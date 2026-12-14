package org.techphantoms.dose

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyPair
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.Signature
import java.security.spec.ECGenParameterSpec
import java.util.Base64
import org.json.JSONObject

/** Only the public key crosses the handoff. The exact inner UTF-8 bytes are signed. */
object DeviceProof {
    private const val alias = "dose.return.v1"

    @Synchronized
    fun keys(): KeyPair {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (store.containsAlias(alias)) {
            val entry = store.getEntry(alias, null) as KeyStore.PrivateKeyEntry
            return KeyPair(entry.certificate.publicKey, entry.privateKey)
        }
        val spec = KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_SIGN)
            .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
            .setDigests(KeyProperties.DIGEST_SHA256)
            .build()
        return KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore")
            .apply { initialize(spec) }.generateKeyPair()
    }

    fun encode(installed: Installed, summary: JSONObject?, pair: KeyPair = keys()): String {
        val plan = JSONObject(installed.json)
        if (summary != null) {
            require(plan.getString("status") == "active")
            require(summary.getInt("revision") == plan.getInt("revision"))
            require(summary.getString("caseId") == plan.getString("caseId"))
        }
        val payload = JSONObject()
            .put("type", if (summary == null) "receipt" else "practice")
            .put("format", "dose-return-v1")
            .put("caseId", plan.getString("caseId"))
            .put("revision", plan.getInt("revision"))
            .put("manifest", installed.hash)
            .put("status", plan.getString("status"))
            .apply { if (summary != null) put("summary", summary) }
            .toString().toByteArray(Charsets.UTF_8)
        val signature = Signature.getInstance("SHA256withECDSA").run {
            initSign(pair.private)
            update(payload)
            sign()
        }
        val b64 = Base64.getEncoder()
        return JSONObject()
            .put("publicKey", b64.encodeToString(pair.public.encoded))
            .put("payload", b64.encodeToString(payload))
            .put("signature", b64.encodeToString(signature))
            .toString()
    }
}
