package org.techphantoms.dose

import android.content.Context
import androidx.room.*
import java.io.InputStream
import java.security.KeyFactory
import java.security.MessageDigest
import java.security.Signature
import java.security.spec.X509EncodedKeySpec
import java.time.LocalDate
import java.time.LocalTime
import java.util.zip.ZipInputStream
import org.json.JSONObject

fun digest(bytes: ByteArray) =
    MessageDigest.getInstance("SHA-256").digest(bytes).joinToString("") { "%02x".format(it) }

fun score(plan: JSONObject, pack: String, amount: Int, time: String): List<String> {
    if (pack in listOf("skip", "unsure")) return listOf(pack)
    return buildList {
        when (pack) {
            "both" -> add("extra_old_pack")
            "old" -> add("wrong_pack")
            "new" -> Unit
            else -> error("Unknown choice")
        }
        if (amount != plan.getInt("amount")) add("wrong_amount")
        if (time != plan.getString("time")) add("wrong_time")
    }
}

fun eligible(p: JSONObject, day: LocalDate): Boolean =
    p.getString("status") == "active" &&
        (p.isNull("start") || day >= LocalDate.parse(p.getString("start"))) &&
        (p.isNull("end") || day <= LocalDate.parse(p.getString("end")))

data class Package(val plan: JSONObject, val files: Map<String, ByteArray>, val hash: String)

object Importer {
    const val CASE = "f18457a2-89b9-48bf-b95b-af661b258810"
    val media =
        setOf(
            "old.jpg",
            "new.jpg",
            "guide.audio",
            "pack.wav",
            "amount.wav",
            "time.wav",
            "help.wav",
            "change.wav",
            "success.wav",
        )

    fun shouldReplace(old: Installed?, incoming: Package): Boolean {
        if (old == null) return true
        val previous = JSONObject(old.json)
        require(incoming.plan.getString("caseId") == previous.getString("caseId")) { "Wrong case" }
        val revision = incoming.plan.getInt("revision")
        val current = previous.getInt("revision")
        require(revision >= current) { "Older revision" }
        if (revision > current) return true
        require(old.hash == incoming.hash) { "Different plan with same revision" }
        return false
    }

    fun verify(stream: InputStream, key: ByteArray, caseId: String = CASE): Package {
        val files = mutableMapOf<String, ByteArray>()
        var total = 0
        ZipInputStream(stream).use { zip ->
            while (true) {
                val entry = zip.nextEntry ?: break
                require(
                    entry.name in media + setOf("manifest.json", "signature.der", "reminder.wav") &&
                        !entry.isDirectory &&
                        entry.name !in files
                ) {
                    "Unexpected bundle entry"
                }
                val buf = java.io.ByteArrayOutputStream()
                val chunk = ByteArray(8192)
                while (true) {
                    val n = zip.read(chunk)
                    if (n < 0) break
                    total += n
                    require(total <= 12_000_000 && buf.size() + n <= 8_000_000) {
                        "Bundle too large"
                    }
                    buf.write(chunk, 0, n)
                }
                files[entry.name] = buf.toByteArray()
            }
        }
        val bytes = files.remove("manifest.json") ?: error("Missing manifest")
        require(bytes.size <= 16000)
        val signature = Signature.getInstance("SHA256withECDSA")
        signature.initVerify(KeyFactory.getInstance("EC").generatePublic(X509EncodedKeySpec(key)))
        signature.update(bytes)
        require(signature.verify(files.remove("signature.der"))) { "Issuer signature failed" }
        val p = JSONObject(bytes.toString(Charsets.UTF_8))
        require(
            p.getInt("schema") == 1 &&
                p.getString("issuer") == "tech-phantoms-demo" &&
                p.getString("caseId") == caseId &&
                p.getInt("revision") > 0
        ) {
            "Wrong case, issuer or schema"
        }
        require(p.getString("zone") == "Asia/Kolkata")
        val active = p.getString("status") == "active"
        require(active || p.getString("status") == "withdrawn")
        require(
            if (active) files.keys == media || files.keys == media + "reminder.wav"
            else files.isEmpty()
        )
        require(
            p.getJSONObject("packs").getString("old") == "stopped" &&
                p.getJSONObject("packs").getString("new") == "current"
        )
        val hashes = p.getJSONObject("media")
        require(hashes.keys().asSequence().toSet() == files.keys)
        files.forEach { (name, b) ->
            require(digest(b) == hashes.getString(name)) { "Damaged media" }
            require(
                b.size > 16 &&
                    when {
                        name.endsWith(".jpg") -> b[0] == 0xff.toByte() && b[1] == 0xd8.toByte()
                        name.endsWith(".wav") ->
                            String(b, 0, 4) == "RIFF" && String(b, 8, 4) == "WAVE"
                        else ->
                            String(b, 0, 4) == "RIFF" ||
                                String(b, 0, 3) == "ID3" ||
                                b[0] == 0xff.toByte()
                    }
            ) {
                "Invalid media type"
            }
        }
        if (active) {
            require(
                p.getString("audioSha256") == hashes.getString("guide.audio") &&
                    p.getString("pack") == "new"
            )
            require(
                p.getInt("amount") in 1..3 && p.getString("time") in listOf("morning", "evening")
            )
            require(p.isNull("food") || p.getString("food") in listOf("before", "after"))
            if (!p.isNull("clock")) LocalTime.parse(p.getString("clock"))
            for (k in listOf("start", "end")) if (!p.isNull(k)) LocalDate.parse(p.getString(k))
            require(
                p.isNull("start") || p.isNull("end") || p.getString("start") <= p.getString("end")
            )
        }
        return Package(p, files, digest(bytes))
    }
}

@Entity
data class Installed(
    @PrimaryKey val slot: Int = 1,
    val json: String,
    val hash: String,
    val installedAt: Long,
)

@Entity(primaryKeys = ["name", "part"])
data class Media(val name: String, val part: Int, val bytes: ByteArray)

@Entity data class Practice(@PrimaryKey val id: String, val json: String)

@Dao
interface Queries {
    @Query("SELECT * FROM Installed WHERE slot=1") fun active(): Installed?

    @Insert(onConflict = OnConflictStrategy.REPLACE) fun put(p: Installed)

    @Query("DELETE FROM Media") fun clearMedia()

    @Insert fun media(m: Media)

    @Query("SELECT bytes FROM Media WHERE name=:name ORDER BY part")
    fun chunks(name: String): List<ByteArray>

    @Insert(onConflict = OnConflictStrategy.REPLACE) fun save(s: Practice)

    @Query("SELECT * FROM Practice ORDER BY rowid DESC LIMIT 40") fun sessions(): List<Practice>
}

@Database(
    entities = [Installed::class, Media::class, Practice::class],
    version = 1,
    exportSchema = false,
)
abstract class Vault : RoomDatabase() {
    abstract fun dao(): Queries

    fun install(pack: Package): String {
        var state = "Installed"
        runInTransaction {
            val old = dao().active()
            val p = pack.plan
            if (!Importer.shouldReplace(old, pack)) {
                state = "Already installed"
                return@runInTransaction
            }
            dao().clearMedia()
            for ((name, bytes) in pack.files) {
                var from = 0
                while (from < bytes.size) {
                    val end = minOf(bytes.size, from + 128000)
                    dao().media(Media(name, from, bytes.copyOfRange(from, end)))
                    from = end
                }
            }
            dao()
                .put(
                    Installed(
                        json = p.toString(),
                        hash = pack.hash,
                        installedAt = System.currentTimeMillis(),
                    )
                )
        }
        return state
    }

    fun bytes(name: String): ByteArray =
        java.io
            .ByteArrayOutputStream()
            .also { out -> dao().chunks(name).forEach { out.write(it) } }
            .toByteArray()

    companion object {
        @Volatile private var instance: Vault? = null

        fun get(c: Context): Vault =
            instance
                ?: synchronized(this) {
                    instance
                        ?: Room.databaseBuilder(
                                c.applicationContext,
                                Vault::class.java,
                                "offline.db",
                            )
                            .allowMainThreadQueries()
                            .build()
                            .also { instance = it }
                }
    }
}
