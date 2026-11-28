package com.dailycoding.challenge.data.api

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

internal class SessionStorage(context: Context) {
    private val preferences = context.getSharedPreferences("synapse_session", Context.MODE_PRIVATE)

    fun load(): String? {
        val encrypted = preferences.getString("encrypted_token", null)
        if (encrypted != null) {
            val (encodedIv, encodedToken) = encrypted.split('.', limit = 2)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            val key = keyStore().getKey(KEY_ALIAS, null) as? SecretKey ?: return null
            cipher.init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, Base64.decode(encodedIv, Base64.NO_WRAP)))
            return cipher.doFinal(Base64.decode(encodedToken, Base64.NO_WRAP)).toString(Charsets.UTF_8)
        }

        // Replace the plaintext session in place on the first launch after upgrade.
        return preferences.getString("token", null)?.also(::save)
    }

    fun save(token: String) {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        val key = keyStore().getKey(KEY_ALIAS, null) as? SecretKey ?: createKey()
        cipher.init(Cipher.ENCRYPT_MODE, key)
        val iv = Base64.encodeToString(cipher.iv, Base64.NO_WRAP)
        val encrypted = Base64.encodeToString(cipher.doFinal(token.toByteArray(Charsets.UTF_8)), Base64.NO_WRAP)
        preferences.edit().putString("encrypted_token", "$iv.$encrypted").remove("token").apply()
    }

    fun clear() {
        preferences.edit().remove("token").remove("encrypted_token").apply()
    }

    private fun keyStore() = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }

    private fun createKey(): SecretKey {
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        generator.init(
            KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setKeySize(256)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .build()
        )
        return generator.generateKey()
    }

    private companion object {
        const val KEY_ALIAS = "synapse_session_key"
    }
}
