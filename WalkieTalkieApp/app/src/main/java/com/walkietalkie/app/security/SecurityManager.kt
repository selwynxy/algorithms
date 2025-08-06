package com.walkietalkie.app.security

import android.content.Context
import android.util.Log
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

class SecurityManager(private val context: Context) {
    
    companion object {
        private const val TAG = "SecurityManager"
        private const val AES_ALGORITHM = "AES"
        private const val AES_TRANSFORMATION = "AES/CBC/PKCS5Padding"
        private const val KEY_LENGTH = 256
    }
    
    private var encryptionKey: SecretKey? = null
    private val secureRandom = SecureRandom()
    
    init {
        generateEncryptionKey()
    }
    
    // 生成加密密钥
    private fun generateEncryptionKey() {
        try {
            val keyGenerator = KeyGenerator.getInstance(AES_ALGORITHM)
            keyGenerator.init(KEY_LENGTH)
            encryptionKey = keyGenerator.generateKey()
            Log.d(TAG, "Encryption key generated")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to generate encryption key", e)
        }
    }
    
    // 从密码生成密钥
    fun generateKeyFromPassword(password: String): SecretKey? {
        return try {
            val digest = MessageDigest.getInstance("SHA-256")
            val hash = digest.digest(password.toByteArray(Charsets.UTF_8))
            SecretKeySpec(hash, AES_ALGORITHM)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to generate key from password", e)
            null
        }
    }
    
    // 设置加密密钥
    fun setEncryptionKey(key: SecretKey) {
        encryptionKey = key
    }
    
    // 加密音频数据
    fun encryptAudioData(audioData: ByteArray): ByteArray? {
        return encryptionKey?.let { key ->
            try {
                val cipher = Cipher.getInstance(AES_TRANSFORMATION)
                
                // 生成随机IV
                val iv = ByteArray(16)
                secureRandom.nextBytes(iv)
                val ivSpec = IvParameterSpec(iv)
                
                cipher.init(Cipher.ENCRYPT_MODE, key, ivSpec)
                val encryptedData = cipher.doFinal(audioData)
                
                // 将IV和加密数据合并
                iv + encryptedData
            } catch (e: Exception) {
                Log.e(TAG, "Failed to encrypt audio data", e)
                null
            }
        }
    }
    
    // 解密音频数据
    fun decryptAudioData(encryptedData: ByteArray): ByteArray? {
        return encryptionKey?.let { key ->
            try {
                if (encryptedData.size < 16) {
                    Log.e(TAG, "Encrypted data too short")
                    return null
                }
                
                // 提取IV和加密数据
                val iv = encryptedData.sliceArray(0..15)
                val cipherData = encryptedData.sliceArray(16 until encryptedData.size)
                
                val cipher = Cipher.getInstance(AES_TRANSFORMATION)
                val ivSpec = IvParameterSpec(iv)
                cipher.init(Cipher.DECRYPT_MODE, key, ivSpec)
                
                cipher.doFinal(cipherData)
            } catch (e: Exception) {
                Log.e(TAG, "Failed to decrypt audio data", e)
                null
            }
        }
    }
    
    // 生成设备ID哈希
    fun generateDeviceIdHash(deviceId: String): String {
        return try {
            val digest = MessageDigest.getInstance("SHA-256")
            val hash = digest.digest(deviceId.toByteArray(Charsets.UTF_8))
            hash.joinToString("") { "%02x".format(it) }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to generate device ID hash", e)
            deviceId
        }
    }
    
    // 验证数据完整性
    fun generateDataHash(data: ByteArray): String {
        return try {
            val digest = MessageDigest.getInstance("SHA-256")
            val hash = digest.digest(data)
            hash.joinToString("") { "%02x".format(it) }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to generate data hash", e)
            ""
        }
    }
    
    // 验证数据完整性
    fun verifyDataIntegrity(data: ByteArray, expectedHash: String): Boolean {
        val actualHash = generateDataHash(data)
        return actualHash == expectedHash
    }
    
    // 生成随机会话ID
    fun generateSessionId(): String {
        val bytes = ByteArray(16)
        secureRandom.nextBytes(bytes)
        return bytes.joinToString("") { "%02x".format(it) }
    }
    
    // 清理敏感数据
    fun cleanup() {
        encryptionKey = null
        Log.d(TAG, "Security manager cleaned up")
    }
}