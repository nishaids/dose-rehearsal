package org.techphantoms.dose

import java.security.SecureRandom
import org.junit.Assert.*
import org.junit.Test

class PinTest {
    @Test fun acceptsOnlyTheEnrolledPin() {
        val stored = DevicePin.create("tablet-4821")
        assertTrue(DevicePin.verify("tablet-4821", stored))
        assertFalse(DevicePin.verify("tablet-4822", stored))
        assertFalse(DevicePin.verify("", stored))
        assertFalse(DevicePin.verify("TABLE-4821", stored))
    }

    @Test fun saltsEveryEnrollment() {
        val random = SecureRandom()
        val salts = (1..20).map {
            val salt = ByteArray(16).also { s -> random.nextBytes(s) }
            val stored = DevicePin.create("same-pin-77", salt)
            assertTrue(DevicePin.verify("same-pin-77", stored))
            stored
        }
        assertEquals(20, salts.toSet().size)
        assertEquals(20, salts.map { it.split("$")[2] }.toSet().size)
    }

    @Test fun rejectsDamagedRecords() {
        val good = DevicePin.create("clinic-pin-9")
        val parts = good.split("$")
        assertFalse(DevicePin.verify("clinic-pin-9", ""))
        assertFalse(DevicePin.verify("clinic-pin-9", "sha256-" + parts[3]))
        assertFalse(DevicePin.verify("clinic-pin-9", "pbkdf2-sha256\$many\$" + parts[2] + "$" + parts[3]))
        assertFalse(DevicePin.verify("clinic-pin-9", "pbkdf2-sha256\$0\$" + parts[2] + "$" + parts[3]))
        assertFalse(DevicePin.verify("clinic-pin-9", parts.joinToString("$") { it.dropLast(1) }))
        assertFalse(DevicePin.verify("clinic-pin-9", "pbkdf2-sha256\$" + parts[1] + "\$zz\$" + parts[3]))
    }

    @Test fun enforcesPinRules() {
        assertNotNull(DevicePin.rules("12345"))
        assertNotNull(DevicePin.rules("111111"))
        assertNotNull(DevicePin.rules("121212"))
        assertNotNull(DevicePin.rules("tablet-4821", "tablet-4822"))
        assertNotNull(DevicePin.rules("x".repeat(65)))
        assertNull(DevicePin.rules("tablet-4821"))
        assertNull(DevicePin.rules("tablet-4821", "tablet-4821"))
        assertThrows(IllegalArgumentException::class.java) { DevicePin.create("111111") }
    }
}
