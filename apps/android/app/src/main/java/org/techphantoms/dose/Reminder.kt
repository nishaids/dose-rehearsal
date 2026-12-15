package org.techphantoms.dose

import android.app.*
import android.content.*
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import java.io.File
import java.time.*
import org.json.JSONObject

object Schedule {
    val zone = ZoneId.of("Asia/Kolkata")

    const val DRIFT_MS = 10 * 60_000L

    /** Downtime that a restart may explain without a clock hold. Longer is reported as a jump. */
    const val DOWNTIME_MS = 24 * 60 * 60_000L

    data class Seen(val wall: Long, val boot: Long)

    enum class Verdict {
        FIRST,
        OK,
        RESTART,
        ROLLBACK,
        JUMPED,
        HELD,
    }

    /** Compare the wall clock against the monotonic clock. A mismatch suspends scheduling. */
    fun clock(now: Long, boot: Long, prior: Seen?, held: Boolean = false): Verdict =
        when {
            held -> Verdict.HELD
            prior == null -> Verdict.FIRST
            now < prior.wall - DRIFT_MS -> Verdict.ROLLBACK
            boot < prior.boot ->
                if (now > prior.wall + DRIFT_MS + DOWNTIME_MS) Verdict.JUMPED
                else Verdict.RESTART
            kotlin.math.abs((now - prior.wall) - (boot - prior.boot)) > DRIFT_MS ->
                Verdict.JUMPED
            else -> Verdict.OK
        }

    fun reliable(v: Verdict) =
        v != Verdict.ROLLBACK && v != Verdict.JUMPED && v != Verdict.HELD

    fun hold(v: Verdict): String? =
        when (v) {
            Verdict.ROLLBACK ->
                "Clock moved backwards. Reminders paused until a staff member checks the time."
            Verdict.JUMPED ->
                "Clock jumped. Reminders paused until a staff member checks the time."
            Verdict.HELD ->
                "Clock changed earlier. Reminders paused until a staff member confirms the time."
            else -> null
        }

    /** A start or end date that cannot be read is a hold, not a reason to crash or to guess. */
    private fun date(p: JSONObject, key: String): LocalDate? =
        if (p.isNull(key)) null else runCatching { LocalDate.parse(p.getString(key)) }.getOrNull()

    fun next(
        p: JSONObject,
        now: ZonedDateTime,
        enabled: Boolean,
        permitted: Boolean,
        zoneOk: Boolean,
        clockOk: Boolean = true,
        test: Boolean = false,
    ): Long? {
        if (
            !enabled ||
                !permitted ||
                !zoneOk ||
                !clockOk ||
                p.isNull("clock") ||
                p.getString("status") != "active"
        )
            return null
        val wall =
            runCatching { LocalTime.parse(p.getString("clock")) }.getOrNull() ?: return null
        val start =
            if (p.isNull("start")) null else date(p, "start") ?: return null
        if (!p.isNull("end") && date(p, "end") == null) return null
        var at = if (test) now.plusSeconds(10) else now.with(wall)
        if (at <= now) at = at.plusDays(1)
        if (!test && start != null && at.toLocalDate() < start)
            at = ZonedDateTime.of(start, at.toLocalTime(), zone)
        if (!eligible(p, at.toLocalDate())) return null
        return at.toInstant().toEpochMilli()
    }

    fun accepts(
        p: JSONObject,
        now: ZonedDateTime,
        cid: String?,
        rev: Int,
        due: Long,
        expected: Long,
        zoneOk: Boolean,
        clockOk: Boolean = true,
    ): Boolean =
        cid == p.getString("caseId") &&
            rev == p.getInt("revision") &&
            due == expected &&
            expected > 0 &&
            clockOk &&
            runCatching { eligible(p, now.toLocalDate()) }.getOrDefault(false) &&
            zoneOk &&
            now.toInstant().toEpochMilli() - due in 0..900000 &&
            runCatching { LocalTime.parse(p.getString("clock")) }.isSuccess
}

class Reminder : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (i.action != "tick") {
            reconcile(c)
            return
        }
        val p = Vault.get(c).dao().active()?.let { JSONObject(it.json) } ?: return
        val prefs = c.getSharedPreferences("device", 0)
        val due = i.getLongExtra("due", 0)
        val expected = prefs.getLong("due", 0)
        if (
            due != expected ||
                i.getIntExtra("rev", 0) != p.getInt("revision") ||
                i.getStringExtra("case") != p.getString("caseId")
        )
            return
        val nm = c.getSystemService(NotificationManager::class.java)
        val am = c.getSystemService(AudioManager::class.java)
        if (
            prefs.getBoolean("remind", false) &&
                permitted(nm) &&
                Schedule.accepts(
                    p,
                    ZonedDateTime.now(zone),
                    i.getStringExtra("case"),
                    i.getIntExtra("rev", 0),
                    due,
                    expected,
                    currentZone(),
                    Schedule.reliable(
                        assess(prefs, System.currentTimeMillis(), android.os.SystemClock.elapsedRealtime())
                    ),
                )
        ) {
            val target =
                Intent(c, MainActivity::class.java)
                    .putExtra("hear", true)
                    .putExtra("revision", p.getInt("revision"))
                    .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            val open =
                PendingIntent.getActivity(
                    c,
                    0,
                    target,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
                )
            nm.notify(
                1,
                Notification.Builder(c, "private")
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle("Dose Rehearsal")
                    .setContentIntent(open)
                    .setVisibility(Notification.VISIBILITY_SECRET)
                    .setAutoCancel(true)
                    .build(),
            )
            if (
                prefs.getBoolean("spoken", false) &&
                    am.ringerMode == AudioManager.RINGER_MODE_NORMAL &&
                    am.getStreamVolume(AudioManager.STREAM_NOTIFICATION) > 0 &&
                    nm.currentInterruptionFilter == NotificationManager.INTERRUPTION_FILTER_ALL &&
                    nm.getNotificationChannel("private")?.sound != null
            ) {
                val cue = Vault.get(c).bytes("reminder.wav")
                if (cue.isNotEmpty()) {
                    val pending = goAsync()
                    val m = MediaPlayer()
                    runCatching {
                            val f = File(c.cacheDir, "cue.wav")
                            f.writeBytes(cue)
                            m.setAudioAttributes(
                                AudioAttributes.Builder()
                                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                                    .build()
                            )
                            m.setDataSource(f.absolutePath)
                            m.setOnCompletionListener {
                                it.release()
                                pending.finish()
                            }
                            m.setOnErrorListener { mp, _, _ ->
                                mp.release()
                                pending.finish()
                                true
                            }
                            m.prepare()
                            m.start()
                        }
                        .onFailure {
                            m.release()
                            pending.finish()
                        }
                }
            }
        }
        reconcile(c, keepAlert = true)
    }

    companion object {
        val zone = Schedule.zone

        fun currentZone() = ZoneId.systemDefault().rules == zone.rules

        private fun permitted(nm: NotificationManager) =
            nm.areNotificationsEnabled() &&
                nm.getNotificationChannel("private")?.importance != NotificationManager.IMPORTANCE_NONE

        private fun assess(prefs: SharedPreferences, wall: Long, boot: Long): Schedule.Verdict {
            val prior =
                prefs.getLong("seenWall", 0).takeIf { it > 0 }?.let {
                    Schedule.Seen(it, prefs.getLong("seenBoot", 0))
                }
            return Schedule.clock(wall, boot, prior, prefs.getBoolean("clockHeld", false) || prefs.contains("clockHold"))
        }

        /** Staff checked the phone clock and accept it as the new reference. */
        fun confirm(c: Context) {
            c.getSharedPreferences("device", 0)
                .edit()
                .putLong("seenWall", System.currentTimeMillis())
                .putLong("seenBoot", android.os.SystemClock.elapsedRealtime())
                .putBoolean("clockHeld", false)
                .remove("clockHold")
                .commit()
            reconcile(c)
        }

        fun reconcile(c: Context, test: Boolean = false, keepAlert: Boolean = false) {
            val alarm = c.getSystemService(AlarmManager::class.java)
            val nm = c.getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(
                NotificationChannel(
                    "private",
                    "Private chime",
                    NotificationManager.IMPORTANCE_DEFAULT,
                )
            )
            val i = Intent(c, Reminder::class.java).setAction("tick")
            val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            val prefs = c.getSharedPreferences("device", 0)
            val p = Vault.get(c).dao().active()?.let { JSONObject(it.json) }
            val now = ZonedDateTime.now(zone)
            val boot = android.os.SystemClock.elapsedRealtime()
            val wall = now.toInstant().toEpochMilli()
            val verdict = assess(prefs, wall, boot)
            val clockOk = Schedule.reliable(verdict)
            prefs.edit().apply {
                if (Schedule.hold(verdict)?.let { putString("clockHold", it) } == null)
                    remove("clockHold")
                putBoolean("clockHeld", !clockOk)
                if (clockOk) putLong("seenWall", wall).putLong("seenBoot", boot)
            }.commit()
            val due =
                p?.let {
                    Schedule.next(
                        it,
                        now,
                        prefs.getBoolean("remind", false),
                        permitted(nm),
                        currentZone(),
                        clockOk,
                        test,
                    )
                }
            alarm.cancel(PendingIntent.getBroadcast(c, 1, i, flags))
            if (!keepAlert || !clockOk || !currentZone()) nm.cancel(1)
            prefs.edit().remove("due").commit()
            if (p == null || due == null) return
            i.putExtra("due", due)
                .putExtra("rev", p.getInt("revision"))
                .putExtra("case", p.getString("caseId"))
            prefs.edit().putLong("due", due).commit()
            alarm.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                due,
                PendingIntent.getBroadcast(c, 1, i, flags),
            )
        }
    }
}
