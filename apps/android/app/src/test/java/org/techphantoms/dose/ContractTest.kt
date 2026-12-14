package org.techphantoms.dose

import java.io.*
import java.time.*
import java.util.zip.*
import org.json.*
import org.junit.Assert.*
import org.junit.Test

class ContractTest {
    private fun JSONArray.toList() = (0 until length()).map { getString(it) }
    private val root = File("../../..")
    private val file = File(root, "artifacts/engineering-fixture.dose")
    private val key = File("src/main/res/raw/issuer.der").readBytes()

    private fun read() = Importer.verify(file.inputStream(), key)

    private fun changed(name: String, value: ByteArray): InputStream {
        val out = ByteArrayOutputStream()
        ZipOutputStream(out).use { z ->
            ZipFile(file).use { original ->
                for (entry in original.entries()) {
                    if (entry.name == name) continue
                    z.putNextEntry(ZipEntry(entry.name))
                    original.getInputStream(entry).use { it.copyTo(z) }
                    z.closeEntry()
                }
            }
            z.putNextEntry(ZipEntry(name))
            z.write(value)
            z.closeEntry()
        }
        return out.toByteArray().inputStream()
    }

    @Test
    fun sharedScoring() {
        val cases = JSONArray(File(root, "contracts/golden.json").readText())
        val p = read().plan
        for (i in 0 until cases.length()) {
            val a = cases.getJSONArray(i)
            assertEquals(
                a.getJSONArray(3).toList(),
                score(p, a.getString(0), a.optInt(1), a.optString(2)),
            )
        }
    }

    @Test
    fun pythonSignatureAndMedia() {
        val pack = read()
        assertEquals(Importer.CASE, pack.plan.getString("caseId"))
        assertTrue(pack.files.getValue("guide.audio").size > 1000)
        val schema = JSONObject(File(root, "contracts/manifest-v1.schema.json").readText())
        val fields = pack.plan.keys().asSequence().toSet()
        assertTrue(fields.containsAll(schema.getJSONArray("required").toList()))
        assertTrue(fields.all { schema.getJSONObject("properties").has(it) })
        assertEquals(64, pack.plan.getString("authorizationSha256").length)
    }

    @Test
    fun wrongCase() {
        assertThrows(Exception::class.java) {
            Importer.verify(file.inputStream(), key, "different")
        }
    }

    @Test
    fun interrupted() {
        assertThrows(Exception::class.java) {
            Importer.verify(file.readBytes().copyOf(6000).inputStream(), key)
        }
    }

    @Test
    fun tamper() {
        assertThrows(Exception::class.java) {
            Importer.verify(changed("new.jpg", ByteArray(512)), key)
        }
    }

    @Test
    fun tamperedSignature() {
        assertThrows(Exception::class.java) {
            Importer.verify(changed("signature.der", ByteArray(66)), key)
        }
    }

    @Test
    fun traversal() {
        assertThrows(Exception::class.java) {
            Importer.verify(changed("../new.jpg", ByteArray(64)), key)
        }
    }

    @Test
    fun oversized() {
        assertThrows(Exception::class.java) {
            Importer.verify(changed("guide.audio", ByteArray(8000001)), key)
        }
    }

    @Test
    fun monotonic() {
        val pack = read()
        val old = Installed(json = pack.plan.toString(), hash = pack.hash, installedAt = 0)
        assertFalse(Importer.shouldReplace(old, pack))
        assertThrows(Exception::class.java) {
            Importer.shouldReplace(old, pack.copy(hash = "other"))
        }
        assertThrows(Exception::class.java) {
            Importer.shouldReplace(
                old.copy(json = JSONObject(old.json).put("revision", 2).toString()),
                pack,
            )
        }
        assertTrue(
            Importer.shouldReplace(old, pack.copy(plan = JSONObject(old.json).put("revision", 2)))
        )
    }

    private val now = ZonedDateTime.of(2026, 12, 13, 17, 0, 0, 0, Schedule.zone)

    @Test
    fun fixedClock() {
        val p = read().plan
        assertEquals(
            now.plusMinutes(90).toInstant().toEpochMilli(),
            Schedule.next(p, now, true, true, true),
        )
        assertEquals(
            Schedule.next(p, now, true, true, true),
            Schedule.next(p, now.plusMinutes(5), true, true, true),
        )
        assertNull(Schedule.next(p, now, false, true, true))
        assertNull(Schedule.next(p, now, true, false, true))
        assertNull(Schedule.next(p, now, true, true, false))
        assertNull(Schedule.next(p.put("clock", JSONObject.NULL), now, true, true, true))
    }

    @Test
    fun staleAlarm() {
        val p = read().plan
        val due = now.toInstant().toEpochMilli()
        fun valid() = Schedule.accepts(p, now, Importer.CASE, 1, due, due, true)
        assertTrue(valid())
        p.put("revision", 2)
        assertFalse(valid())
        p.put("revision", 1).put("status", "withdrawn")
        assertFalse(valid())
        assertNull(Schedule.next(p, now, true, true, true))
    }

    @Test
    fun boundedDates() {
        val p = read().plan.put("start", "2026-12-14").put("end", "2026-12-15")
        assertFalse(eligible(p, now.toLocalDate()))
        assertTrue(eligible(p, now.plusDays(1).toLocalDate()))
        assertNull(Schedule.next(p, now.plusDays(3), true, true, true))
    }
}
