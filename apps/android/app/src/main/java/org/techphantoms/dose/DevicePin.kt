package org.techphantoms.dose

import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

/**
 * Per-device staff PIN. Only a salted PBKDF2 hash is stored on the phone.
 * No PIN or PIN hash is compiled into the application.
 */
object DevicePin {
    private const val ROUNDS = 120_000
    private const val BITS = 256
    private const val SCHEME = "pbkdf2-sha256"

    /** Return the reason the PIN and confirmation are not acceptable, or null. */
    fun rules(pin: String, confirm: String? = pin): String? {
        return when {
            pin.length < 6 -> "Use at least 6 characters."
            pin.length > 64 -> "Use 64 characters or fewer."
            pin.toSet().size < 4 -> "Use at least 4 different characters."
            pin.all(Char::isDigit) && pin.toSet().size < 5 -> "Use more different digits."
            confirm != null && confirm != pin -> "The two PIN entries differ."
            else -> null
        }
    }

    fun create(pin: String, salt: ByteArray? = null): String {
        require(rules(pin) == null) { rules(pin)!! }
        val nonce = salt ?: ByteArray(16).also { SecureRandom().nextBytes(it) }
        return listOf(
                SCHEME,
                ROUNDS.toString(),
                hex(nonce),
                hex(pin.toByteArray(Charsets.UTF_8), nonce),
            )
            .joinToString("$")
    }

    fun verify(pin: String, stored: String): Boolean {
        val parts = stored.split("$")
        if (parts.size != 4 || parts[0] != SCHEME) return false
        val rounds = parts[1].toIntOrNull() ?: return false
        if (rounds !in 10_000..1_000_000) return false
        val salt = unhex(parts[2]) ?: return false
        val expected = unhex(parts[3]) ?: return false
        return MessageDigest.isEqual(hash(pin.toByteArray(Charsets.UTF_8), salt, rounds), expected)
    }

    private fun hex(bytes: ByteArray, salt: ByteArray? = null) =
        (if (salt == null) bytes else hash(bytes, salt, ROUNDS)).joinToString("") {
            "%02x".format(it)
        }

    private fun hash(bytes: ByteArray, salt: ByteArray, rounds: Int): ByteArray {
        val pin = bytes.toString(Charsets.UTF_8).toCharArray()
        val spec = PBEKeySpec(pin, salt, rounds, BITS)
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        } finally {
            spec.clearPassword()
            pin.fill('\u0000')
        }
    }

    private fun unhex(text: String): ByteArray? {
        if (text.length % 2 != 0) return null
        val out = ByteArray(text.length / 2)
        for (i in out.indices) {
            val high = text[2 * i].digitToIntOrNull(16) ?: return null
            val low = text[2 * i + 1].digitToIntOrNull(16) ?: return null
            out[i] = ((high shl 4) or low).toByte()
        }
        return out
    }
}
