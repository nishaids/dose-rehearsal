package org.techphantoms.dose

import java.security.KeyPairGenerator
import java.security.Signature
import java.util.Base64
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class ProofTest {
    private val keys = KeyPairGenerator.getInstance("EC").apply { initialize(256) }.generateKeyPair()
    private val plan = JSONObject().put("caseId", Importer.CASE).put("revision", 3).put("status", "active")
    private val installed = Installed(json = plan.toString(), hash = digest(plan.toString().toByteArray()), installedAt = 1)
    private val summary = JSONObject().put("caseId", Importer.CASE).put("revision", 3)

    @Test fun signedPracticeAndReceipt() {
        for (item in listOf(summary, null)) {
            val outer = JSONObject(DeviceProof.encode(installed, item, keys))
            val bytes = Base64.getDecoder().decode(outer.getString("payload"))
            val signature = Base64.getDecoder().decode(outer.getString("signature"))
            val inner = JSONObject(String(bytes))
            assertEquals(installed.hash, inner.getString("manifest"))
            assertEquals(item != null, inner.has("summary"))
            val verifier = Signature.getInstance("SHA256withECDSA")
            verifier.initVerify(keys.public)
            verifier.update(bytes)
            assertTrue(verifier.verify(signature))
            verifier.update(bytes + 1.toByte())
            assertFalse(verifier.verify(signature))
        }
    }

    @Test fun rejectEarlierSession() {
        assertThrows(IllegalArgumentException::class.java) {
            DeviceProof.encode(installed, summary.put("revision", 2), keys)
        }
    }

    @Test fun cannotSignPracticeOnWithdrawal() {
        val off = installed.copy(json = plan.put("status","withdrawn").toString())
        assertThrows(IllegalArgumentException::class.java) { DeviceProof.encode(off, summary, keys) }
        assertTrue(JSONObject(DeviceProof.encode(off, null, keys)).has("signature"))
    }
}
