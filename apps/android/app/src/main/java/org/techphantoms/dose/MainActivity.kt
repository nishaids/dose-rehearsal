package org.techphantoms.dose

import android.app.NotificationManager
import android.graphics.BitmapFactory
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.*
import java.io.File
import java.time.LocalDate
import java.util.UUID
import org.json.*

private val ink = Color(0xff183e33)
private val paper = Color(0xfff6f3e9)

class MainActivity : ComponentActivity() {
    private val vault by lazy { Vault.get(this) }
    private val prefs by lazy { getSharedPreferences("device", 0) }
    private var screen by mutableStateOf("home")
    private var message by mutableStateOf("")
    private var plan by mutableStateOf<JSONObject?>(null)
    private var version by mutableIntStateOf(0)
    private var session: JSONObject? = null
    private var pack by mutableStateOf("")
    private var amount by mutableIntStateOf(0)
    private var issues by mutableStateOf(listOf<String>())
    private var slow by mutableStateOf(false)
    private var large by mutableStateOf(false)
    private var caregiver by mutableStateOf(false)
    private var day by mutableStateOf(LocalDate.now(Reminder.zone))
    private var dateOverride = false
    private var haptic by mutableStateOf(false)

    private fun pinFailure() {
        val n = prefs.getInt("failed", 0) + 1
        prefs
            .edit()
            .putInt("failed", n)
            .putLong("lockUntil", if (n % 5 == 0) System.currentTimeMillis() + 30000 else 0L)
            .apply()
    }

    private fun purgeQuestions() {
        val days = prefs.getInt("retention", 7)
        filesDir
            .listFiles()
            ?.filter {
                it.name.startsWith("question-new-") &&
                    it.lastModified() < System.currentTimeMillis() - days * 86400000L
            }
            ?.forEach { it.delete() }
    }

    override fun onResume() {
        super.onResume()
        if (!dateOverride) day = LocalDate.now(Reminder.zone)
        purgeQuestions()
    }

    private var player: MediaPlayer? = null
    private var recorder: MediaRecorder? = null
    private var recording by mutableStateOf(false)
    private var exportText = ""
    private var staffOpen = false
    private val pick =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            if (uri != null && staffOpen)
                runCatching {
                        val parsed =
                            contentResolver.openInputStream(uri)!!.use {
                                Importer.verify(
                                    it,
                                    resources.openRawResource(R.raw.issuer).use { k ->
                                        k.readBytes()
                                    },
                                )
                            }
                        message = vault.install(parsed)
                        reload()
                        session = null
                        dateOverride = false
                        day = LocalDate.now(Reminder.zone)
                        Reminder.reconcile(this)
                    }
                    .onFailure { message = it.localizedMessage ?: "Import failed" }
        }
    private val send =
        registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri
            ->
            if (uri != null && staffOpen)
                runCatching {
                        contentResolver.openOutputStream(uri)!!.use {
                            it.write(exportText.toByteArray())
                        }
                        message = "Summary saved for in-person return"
                    }
                    .onFailure { message = "Could not save summary" }
        }
    private val notify =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) {
            Reminder.reconcile(this)
            version++
        }
    private val mic =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) {
            if (it && staffOpen) startRecording() else message = "Microphone permission required"
        }

    private fun reload() {
        plan = vault.dao().active()?.let { JSONObject(it.json) }
        version++
    }

    private fun playFile(f: File) {
        player?.release()
        player = null
        runCatching {
                val m = MediaPlayer()
                player = m
                m.setDataSource(f.absolutePath)
                m.prepare()
                if (slow) m.playbackParams = m.playbackParams.setSpeed(.8f)
                m.start()
            }
            .onFailure { message = "Audio unavailable" }
    }

    private fun play(name: String) {
        if (
            plan == null ||
                !eligible(plan!!, if (dateOverride) day else LocalDate.now(Reminder.zone))
        )
            return
        val b = vault.bytes(name)
        if (b.isEmpty()) return
        val f = File(cacheDir, "replay.bin")
        player?.release()
        player = null
        f.writeBytes(b)
        playFile(f)
    }

    private fun questionFile() =
        File(filesDir, "question-new-" + (plan?.optInt("revision") ?: 0) + ".m4a")

    private fun startRecording() {
        runCatching {
                @Suppress("DEPRECATION") val r = MediaRecorder()
                recorder = r
                r.setAudioSource(MediaRecorder.AudioSource.MIC)
                r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                r.setOutputFile(questionFile().absolutePath)
                r.setMaxDuration(60000)
                r.setOnInfoListener { _, what, _ ->
                    if (what == MediaRecorder.MEDIA_RECORDER_INFO_MAX_DURATION_REACHED)
                        stopRecording()
                }
                r.prepare()
                r.start()
                recording = true
            }
            .onFailure {
                stopRecording()
                message = "Recording unavailable"
            }
    }

    private fun stopRecording() {
        runCatching { recorder?.stop() }
        recorder?.release()
        recorder = null
        recording = false
        version++
    }

    private fun startSession() {
        session =
            JSONObject()
                .put("_installed", vault.dao().active()!!.hash)
                .put("id", UUID.randomUUID().toString())
                .put("caseId", Importer.CASE)
                .put("revision", plan!!.getInt("revision"))
                .put("practiceDate", day.toString())
                .put("role", if (caregiver) "caregiver" else "patient")
                .put("consent", caregiver)
                .put("attempts", JSONArray())
                .put("help", JSONArray())
                .put("reopened24h", false)
    }

    private fun save() {
        session?.let { vault.dao().save(Practice(it.getString("id"), it.toString())) }
    }

    private fun finish(choice: String, time: String) {
        if (session == null) startSession()
        val a = JSONObject().put("choice", choice)
        if (choice !in listOf("skip", "unsure")) a.put("amount", amount).put("time", time)
        session!!.getJSONArray("attempts").put(a)
        save()
        issues = score(plan!!, choice, amount, time)
        go(if (choice == "skip" || issues.isEmpty()) "guide" else "feedback")
    }

    private fun go(next: String) {
        if (next == "home") {
            session = null
            day = LocalDate.now(Reminder.zone)
            dateOverride = false
            caregiver = false
        }
        player?.release()
        player = null
        screen = next
        when (next) {
            "pack",
            "amount",
            "time",
            "help" -> play("$next.wav")
            "feedback" ->
                play(if (issues.any { it.contains("pack") }) "change.wav" else "guide.audio")
            "guide" -> {
                if (
                    session == null ||
                        (session!!.optBoolean("reopened24h").not() &&
                            System.currentTimeMillis() -
                                (vault.dao().active()?.installedAt ?: Long.MAX_VALUE) >= 86400000 &&
                            session!!.getJSONArray("attempts").length() == 0)
                )
                    startSession()
                if (
                    System.currentTimeMillis() -
                        (vault.dao().active()?.installedAt ?: Long.MAX_VALUE) >= 86400000
                )
                    session!!.put("reopened24h", true)
                save()
                play("guide.audio")
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        reload()
        Reminder.reconcile(this)
        haptic = prefs.getBoolean("haptic", false)
        slow = prefs.getBoolean("slow", false)
        large = prefs.getBoolean("large", false)
        if (
            intent.getBooleanExtra("hear", false) &&
                plan?.let {
                    eligible(it, day) && it.getInt("revision") == intent.getIntExtra("revision", -1)
                } == true
        )
            go("guide")
        setContent {
            MaterialTheme { Surface(color = paper, modifier = Modifier.fillMaxSize()) { UI() } }
        }
    }

    override fun onStop() {
        player?.release()
        player = null
        if (recording) stopRecording()
        super.onStop()
    }

    override fun onDestroy() {
        player?.release()
        super.onDestroy()
    }

    @Composable
    private fun IconChoice(symbol: String, label: String, action: () -> Unit) {
        Box(
            Modifier.padding(4.dp)
                .size(if (large) 76.dp else 60.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(Color(0xffe5e8d9))
                .clickable {
                    if (haptic)
                        window.decorView.performHapticFeedback(
                            android.view.HapticFeedbackConstants.KEYBOARD_TAP
                        )
                    action()
                }
                .clearAndSetSemantics {
                    contentDescription = label
                    role = Role.Button
                    onClick {
                        action()
                        true
                    }
                },
            contentAlignment = Alignment.Center,
        ) {
            Text(symbol, fontSize = 28.sp, color = ink)
        }
    }

    @Composable
    private fun Photo(id: String, action: (() -> Unit)? = null) {
        val bmp =
            remember(id, version) {
                val bytes = vault.bytes("$id.jpg")
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            }
        val label = if (id == "old") "கோடுகள் உள்ள பழைய பை" else "வட்டம் உள்ள புதிய பை"
        val mod =
            Modifier.padding(4.dp)
                .size(if (large) 148.dp else 125.dp)
                .clip(RoundedCornerShape(16.dp))
        if (bmp != null)
            Image(bmp, label, if (action == null) mod else mod.clickable(onClick = action))
    }

    private fun leaveStaff() {
        if (recording) stopRecording()
        staffOpen = false
        message = ""
        session = null
        go("home")
    }

    @Composable
    private fun UI() {
        val refreshKey = version
        val p = remember(refreshKey, plan) { plan }
        var pin by remember { mutableStateOf("") }
        var confirmPin by remember { mutableStateOf("") }
        var currentPin by remember { mutableStateOf("") }
        var nextPin by remember { mutableStateOf("") }
        var dateText by remember { mutableStateOf(day.toString()) }
        val active = p != null && eligible(p, day)
        BackHandler(screen != "home") {
            when (screen) {
                "staff",
                "unlock" -> leaveStaff()
                "time" -> go("amount")
                "amount" -> go("pack")
                else -> go("home")
            }
        }
        Column(
            Modifier.fillMaxSize()
                .systemBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            if (screen == "unlock") {
                Text("Pharmacist unlock", style = MaterialTheme.typography.h5)
                val stored = prefs.getString("pinHash", null)
                val locked = System.currentTimeMillis() < prefs.getLong("lockUntil", 0)
                if (stored == null) {
                    Text("Set a PIN for this phone. It stays on the device.")
                    OutlinedTextField(
                        pin,
                        { pin = it },
                        label = { Text("New device PIN") },
                        visualTransformation = PasswordVisualTransformation(),
                    )
                    OutlinedTextField(
                        confirmPin,
                        { confirmPin = it },
                        label = { Text("Repeat device PIN") },
                        visualTransformation = PasswordVisualTransformation(),
                    )
                    Button(
                        enabled = !locked,
                        onClick = {
                            val rule = DevicePin.rules(pin.trim(), confirmPin.trim())
                            if (rule != null) {
                                message = rule
                            } else {
                                prefs
                                    .edit()
                                    .putString("pinHash", DevicePin.create(pin.trim()))
                                    .remove("failed")
                                    .remove("lockUntil")
                                    .apply()
                                staffOpen = true
                                screen = "staff"
                                message = "PIN set on this phone"
                            }
                            pin = ""
                            confirmPin = ""
                        }
                    ) {
                        Text("Set PIN")
                    }
                } else {
                    OutlinedTextField(
                        pin,
                        { pin = it },
                        label = { Text("Device PIN") },
                        visualTransformation = PasswordVisualTransformation(),
                    )
                    Button(
                        enabled = !locked,
                        onClick = {
                            if (locked) {
                                message = "Please wait before retrying"
                            } else if (DevicePin.verify(pin.trim(), stored)) {
                                staffOpen = true
                                screen = "staff"
                                message = ""
                                prefs.edit().remove("failed").apply()
                            } else {
                                message = "Check the PIN"
                                pinFailure()
                            }
                            pin = ""
                        }
                    ) {
                        Text("Unlock")
                    }
                }
                if (locked) Text("Too many attempts. Wait 30 seconds.")
                Text(message)
                return@Column
            }
            if (screen == "staff" && staffOpen) {
                Text("Counter handoff", style = MaterialTheme.typography.h4)
                Text(
                    "Installed revision " +
                        (p?.optInt("revision") ?: "—") +
                        " · " +
                        (p?.optString("status") ?: "Awaiting file")
                )
                Button(onClick = { pick.launch(arrayOf("*/*")) }) { Text("Import signed plan") }
                Text(message, color = ink)
                Text("Device PIN", style = MaterialTheme.typography.h6)
                OutlinedTextField(
                    currentPin,
                    { currentPin = it },
                    label = { Text("Current PIN") },
                    visualTransformation = PasswordVisualTransformation(),
                )
                OutlinedTextField(
                    nextPin,
                    { nextPin = it },
                    label = { Text("New PIN") },
                    visualTransformation = PasswordVisualTransformation(),
                )
                Button(
                    onClick = {
                        val stored = prefs.getString("pinHash", null)
                        val rule = DevicePin.rules(nextPin.trim())
                        when {
                            stored == null -> message = "Set a PIN first"
                            System.currentTimeMillis() < prefs.getLong("lockUntil", 0) ->
                                message = "Please wait before retrying"
                            rule != null -> message = rule
                            !DevicePin.verify(currentPin.trim(), stored) -> {
                                message = "Check the current PIN"
                                pinFailure()
                            }
                            else -> {
                                prefs
                                    .edit()
                                    .putString("pinHash", DevicePin.create(nextPin.trim()))
                                    .apply()
                                message = "Device PIN changed"
                            }
                        }
                        currentPin = ""
                        nextPin = ""
                    }
                ) {
                    Text("Change PIN")
                }
                Button(onClick = { leaveStaff() }) { Text("Open patient view") }
                if (p == null) return@Column
                OutlinedTextField(
                    dateText,
                    { dateText = it },
                    label = { Text("Practice date · YYYY-MM-DD") },
                )
                Button(
                    onClick = {
                        runCatching {
                                val d = LocalDate.parse(dateText)
                                require(eligible(p, d))
                                day = d
                                dateOverride = true
                                session = null
                                message = "Practice date set"
                            }
                            .onFailure { message = "Outside supported dates" }
                    }
                ) {
                    Text("Set practice date")
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        caregiver,
                        {
                            caregiver = it
                            session = null
                        },
                    )
                    Text("Caregiver consents to separate practice")
                }
                val nm = getSystemService(NotificationManager::class.java)
                val am = getSystemService(AudioManager::class.java)
                Text(
                    "Notifications " +
                        nm.areNotificationsEnabled() +
                        " · inexact alarm · zone " +
                        java.time.ZoneId.systemDefault() +
                        " · ringer " +
                        am.ringerMode +
                        " · volume " +
                        am.getStreamVolume(AudioManager.STREAM_NOTIFICATION) +
                        " · DND " +
                        nm.currentInterruptionFilter
                )
                Text(
                    "Approved clock " +
                        (if (p.isNull("clock")) "unconfigured" else p.getString("clock")) +
                        " · due " +
                        prefs.getLong("due", 0)
                )
                prefs.getString("clockHold", null)?.let {
                    Text(it)
                    Button(
                        onClick = {
                            Reminder.confirm(this@MainActivity)
                            version++
                        }
                    ) {
                        Text("Confirm device time")
                    }
                }
                Button(
                    onClick = {
                        prefs.edit().putBoolean("remind", true).apply()
                        if (Build.VERSION.SDK_INT >= 33)
                            notify.launch(android.Manifest.permission.POST_NOTIFICATIONS)
                        else Reminder.reconcile(this@MainActivity)
                        version++
                    }
                ) {
                    Text("Enable private chime")
                }
                Row {
                    TextButton(
                        onClick = {
                            Reminder.reconcile(this@MainActivity, true)
                            version++
                        }
                    ) {
                        Text("Test chime")
                    }
                    TextButton(
                        onClick = {
                            prefs.edit().putBoolean("remind", false).apply()
                            Reminder.reconcile(this@MainActivity)
                            version++
                        }
                    ) {
                        Text("Disable")
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        haptic,
                        {
                            haptic = it
                            prefs.edit().putBoolean("haptic", it).apply()
                        },
                    )
                    Text("Haptic feedback")
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        prefs.getBoolean("spoken", false),
                        {
                            prefs.edit().putBoolean("spoken", it).apply()
                            version++
                        },
                    )
                    Text("Allow reviewed spoken reminder when sound is on")
                }
                Text("Pack-linked question · current circle pack")
                Text("Delete on next open after " + prefs.getInt("retention", 7) + " days")
                Row {
                    for (n in listOf(1, 7, 30)) TextButton(
                        onClick = {
                            prefs.edit().putInt("retention", n).apply()
                            purgeQuestions()
                            version++
                        }
                    ) {
                        Text("$n days")
                    }
                }
                Button(
                    onClick = {
                        if (recording) stopRecording()
                        else mic.launch(android.Manifest.permission.RECORD_AUDIO)
                    }
                ) {
                    Text(if (recording) "Finish recording" else "I consent · record question")
                }
                if (questionFile().exists())
                    Row {
                        TextButton(onClick = { playFile(questionFile()) }) {
                            Text("Replay question")
                        }
                        TextButton(
                            onClick = {
                                questionFile().delete()
                                version++
                            }
                        ) {
                            Text("Delete question")
                        }
                    }
                val installed = vault.dao().active()
                Text("Local sessions · hand the phone to staff")
                for (s in vault.dao().sessions()) {
                    val j = JSONObject(s.json)
                    Text(
                        j.getString("role") +
                            " · r" +
                            j.getInt("revision") +
                            " · " +
                            j.optString("practiceDate")
                    )
                    val answers = j.getJSONArray("attempts")
                    for (index in 0 until answers.length()) {
                        val a = answers.getJSONObject(index)
                        val diffs =
                            if (
                                j.getInt("revision") == p.getInt("revision") &&
                                    p.optString("status") == "active"
                            )
                                score(
                                        p,
                                        a.getString("choice"),
                                        a.optInt("amount"),
                                        a.optString("time"),
                                    )
                                    .joinToString(", ")
                                    .ifEmpty { "Matched" }
                            else "See pinned revision at workstation"
                        Text((if (index == 0) "First" else "Retry") + " · " + diffs)
                    }
                    Text("Self-reported help: " + j.getJSONArray("help"))
                    TextButton(
                        onClick = {
                            exportText = JSONObject(s.json).apply { remove("_installed") }.toString()
                            send.launch("practice-" + s.id + ".json")
                        }
                    ) {
                        Text("Return this summary")
                    }
                    if (installed != null && j.optString("_installed") == installed.hash) {
                        TextButton(onClick = {
                            runCatching {
                                val copy = JSONObject(s.json).apply { remove("_installed") }
                                exportText = DeviceProof.encode(installed, copy)
                                send.launch("signed-practice-" + s.id + ".json")
                            }.onFailure { message = "Unable to sign this summary" }
                        }) { Text("Export signed practice") }
                    }
                }
                if (installed != null) {
                    Text("The original return is unsigned. Use a signed export for device verification.")
                    var fingerprint by remember { mutableStateOf("") }
                    TextButton(onClick = {
                        fingerprint = runCatching {
                            digest(DeviceProof.keys().public.encoded).chunked(4).joinToString(" ")
                        }.getOrDefault("Device key unavailable")
                    }) { Text("Show device fingerprint") }
                    Text(fingerprint)
                    Button(onClick = {
                        runCatching {
                            exportText = DeviceProof.encode(installed, null)
                            send.launch("receipt-r" + p.optInt("revision") + ".json")
                        }.onFailure { message = "Unable to sign the receipt" }
                    }) { Text("Export signed installation receipt") }
                    Text("Hand the file to the pharmacist. Nothing has been sent online.")
                }
                return@Column
            }
            Spacer(Modifier.height(14.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                IconChoice("↶", "பின்னால்") {
                    go(
                        when (screen) {
                            "time" -> "amount"
                            "amount" -> "pack"
                            else -> "home"
                        }
                    )
                }
                IconChoice("⚙", "பணியாளர்") {
                    screen = "unlock"
                    message = ""
                }
            }
            Spacer(Modifier.height(24.dp))
            if (!active) {
                IconChoice("📂", "திட்டத்தைச் சேர்க்க பணியாளரை அழைக்கவும்") { screen = "unlock" }
                return@Column
            }
            when (screen) {
                "home" -> {
                    Row {
                        Photo("old")
                        Photo("new")
                    }
                    Row {
                        IconChoice("☞", "பயிற்சி தொடங்கு") {
                            startSession()
                            go("pack")
                        }
                        IconChoice("▶", "வழிகாட்டியைக் கேட்க") { go("guide") }
                    }
                }
                "pack" -> {
                    val retry = (session?.getJSONArray("attempts")?.length() ?: 0) > 0
                    Row {
                        for (id in if (retry) listOf("new", "old") else listOf("old", "new")) Photo(
                            id
                        ) {
                            pack = id
                            go("amount")
                        }
                    }
                    IconChoice("▣▣", "இரண்டு பைகளும்") {
                        pack = "both"
                        go("amount")
                    }
                }
                "amount" ->
                    Row {
                        for (n in 1..3) IconChoice(
                            "●".repeat(n),
                            listOf("ஒரு மாத்திரை", "இரண்டு மாத்திரைகள்", "மூன்று மாத்திரைகள்")[
                                n - 1],
                        ) {
                            amount = n
                            go("time")
                        }
                    }
                "time" ->
                    Row {
                        IconChoice("🌄", "காலை") { finish(pack, "morning") }
                        IconChoice("🌆", "மாலை") { finish(pack, "evening") }
                    }
                "feedback" -> {
                    Photo("new")
                    Row {
                        IconChoice("↻", "மீண்டும் முயற்சி") { go("pack") }
                        IconChoice("▶", "வழிகாட்டி") { go("guide") }
                    }
                }
                "guide" -> {
                    Photo("new")
                    Row {
                        Text(
                            "●".repeat(p!!.getInt("amount")),
                            fontSize = 30.sp,
                            modifier =
                                Modifier.semantics {
                                    contentDescription =
                                        listOf(
                                            "ஒரு மாத்திரை",
                                            "இரண்டு மாத்திரைகள்",
                                            "மூன்று மாத்திரைகள்",
                                        )[p.getInt("amount") - 1]
                                },
                        )
                        Text(if (p.getString("time") == "morning") "🌄" else "🌆", fontSize = 32.sp)
                        if (!p.isNull("food"))
                            Text(
                                if (p.getString("food") == "after") "🍽 → 💊" else "💊 → 🍽",
                                fontSize = 29.sp,
                            )
                    }
                    IconChoice("▶", "தமிழில் மீண்டும் கேட்க") { play("guide.audio") }
                }
                "help" -> {
                    val keys = listOf("unsure", "old_plan", "missing_pack", "cost", "staff")
                    val labels =
                        listOf(
                            "தெரியவில்லை",
                            "பழைய திட்டம்",
                            "பை இல்லை",
                            "வாங்க முடியவில்லை",
                            "பணியாளரை அழைக்கவும்",
                        )
                    for ((index, k) in keys.withIndex()) IconChoice(
                        listOf("？", "↶", "📦", "🪙", "✋")[index],
                        labels[index],
                    ) {
                        if (session == null) startSession()
                        session!!.getJSONArray("help").put(k)
                        save()
                        go("hand")
                    }
                }
                "hand" ->
                    IconChoice("🤝", "இந்தத் தொலைபேசியைப் பணியாளரிடம் காட்டுங்கள்") {
                        screen = "unlock"
                    }
            }
            if (screen in listOf("pack", "amount", "time"))
                Row {
                    IconChoice("？", "தெரியவில்லை") { finish("unsure", "") }
                    IconChoice("⇥", "தவிர்த்து வழிகாட்டிக்குச் செல்ல") { finish("skip", "") }
                }
            Spacer(Modifier.height(16.dp))
            Row {
                IconChoice("🔊", "மீண்டும் கேட்க") {
                    play(
                        if (screen in listOf("pack", "amount", "time", "help")) "$screen.wav"
                        else "guide.audio"
                    )
                }
                IconChoice("✋", "உதவி") { go("help") }
            }
            Row {
                IconChoice("⊕", "பெரிய படம்") {
                    large = !large
                    prefs.edit().putBoolean("large", large).apply()
                }
                IconChoice("🐢", "மெதுவாகக் கேட்க") {
                    slow = !slow
                    prefs.edit().putBoolean("slow", slow).apply()
                }
            }
        }
    }
}
