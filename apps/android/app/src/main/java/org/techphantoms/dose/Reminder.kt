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

    fun next(
        p: JSONObject,
        now: ZonedDateTime,
        enabled: Boolean,
        permitted: Boolean,
        zoneOk: Boolean,
        test: Boolean = false,
    ): Long? {
        if (
            !enabled ||
                !permitted ||
                !zoneOk ||
                p.isNull("clock") ||
                p.getString("status") != "active"
        )
            return null
        var at = if (test) now.plusSeconds(10) else now.with(LocalTime.parse(p.getString("clock")))
        if (at <= now) at = at.plusDays(1)
        if (!test && !p.isNull("start") && at.toLocalDate() < LocalDate.parse(p.getString("start")))
            at = ZonedDateTime.of(LocalDate.parse(p.getString("start")), at.toLocalTime(), zone)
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
    ): Boolean =
        cid == p.getString("caseId") &&
            rev == p.getInt("revision") &&
            due == expected &&
            expected > 0 &&
            eligible(p, now.toLocalDate()) &&
            zoneOk &&
            now.toInstant().toEpochMilli() - due in 0..900000 &&
            !p.isNull("clock")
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
                nm.areNotificationsEnabled() &&
                Schedule.accepts(
                    p,
                    ZonedDateTime.now(zone),
                    i.getStringExtra("case"),
                    i.getIntExtra("rev", 0),
                    due,
                    expected,
                    currentZone(),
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
            val due =
                p?.let {
                    Schedule.next(
                        it,
                        ZonedDateTime.now(zone),
                        prefs.getBoolean("remind", false),
                        nm.areNotificationsEnabled(),
                        currentZone(),
                        test,
                    )
                }
            if (test && due == null) return
            alarm.cancel(PendingIntent.getBroadcast(c, 1, i, flags))
            if (!keepAlert) nm.cancel(1)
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
