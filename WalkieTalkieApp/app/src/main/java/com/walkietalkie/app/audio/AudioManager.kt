package com.walkietalkie.app.audio

import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.util.Log
import kotlinx.coroutines.*
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import kotlin.coroutines.CoroutineContext

class AudioManager(private val context: Context) : CoroutineScope {
    
    companion object {
        private const val TAG = "AudioManager"
        private const val SAMPLE_RATE = 44100
        private const val CHANNEL_CONFIG_IN = AudioFormat.CHANNEL_IN_MONO
        private const val CHANNEL_CONFIG_OUT = AudioFormat.CHANNEL_OUT_MONO
        private const val AUDIO_FORMAT = AudioFormat.ENCODING_PCM_16BIT
    }
    
    private val job = SupervisorJob()
    override val coroutineContext: CoroutineContext = Dispatchers.IO + job
    
    private var audioRecord: AudioRecord? = null
    private var audioTrack: AudioTrack? = null
    private var isRecording = false
    private var isPlaying = false
    
    private val bufferSize = AudioRecord.getMinBufferSize(
        SAMPLE_RATE,
        CHANNEL_CONFIG_IN,
        AUDIO_FORMAT
    )
    
    private val playBufferSize = AudioTrack.getMinBufferSize(
        SAMPLE_RATE,
        CHANNEL_CONFIG_OUT,
        AUDIO_FORMAT
    )
    
    private var onAudioDataReceived: ((ByteArray) -> Unit)? = null
    
    fun setOnAudioDataReceivedListener(listener: (ByteArray) -> Unit) {
        onAudioDataReceived = listener
    }
    
    fun startRecording() {
        if (isRecording) return
        
        try {
            audioRecord = AudioRecord(
                MediaRecorder.AudioSource.MIC,
                SAMPLE_RATE,
                CHANNEL_CONFIG_IN,
                AUDIO_FORMAT,
                bufferSize
            )
            
            if (audioRecord?.state != AudioRecord.STATE_INITIALIZED) {
                Log.e(TAG, "AudioRecord initialization failed")
                return
            }
            
            audioRecord?.startRecording()
            isRecording = true
            
            launch {
                recordAudio()
            }
            
            Log.d(TAG, "Recording started")
        } catch (e: Exception) {
            Log.e(TAG, "Error starting recording", e)
        }
    }
    
    fun stopRecording() {
        if (!isRecording) return
        
        isRecording = false
        audioRecord?.stop()
        audioRecord?.release()
        audioRecord = null
        
        Log.d(TAG, "Recording stopped")
    }
    
    private suspend fun recordAudio() = withContext(Dispatchers.IO) {
        val buffer = ByteArray(bufferSize)
        
        while (isRecording && audioRecord != null) {
            val bytesRead = audioRecord?.read(buffer, 0, buffer.size) ?: 0
            
            if (bytesRead > 0) {
                // 发送音频数据
                onAudioDataReceived?.invoke(buffer.copyOf(bytesRead))
            }
        }
    }
    
    fun playAudio(audioData: ByteArray) {
        launch {
            try {
                if (audioTrack == null || audioTrack?.state != AudioTrack.STATE_INITIALIZED) {
                    audioTrack = AudioTrack(
                        android.media.AudioManager.STREAM_MUSIC,
                        SAMPLE_RATE,
                        CHANNEL_CONFIG_OUT,
                        AUDIO_FORMAT,
                        playBufferSize,
                        AudioTrack.MODE_STREAM
                    )
                }
                
                if (audioTrack?.state == AudioTrack.STATE_INITIALIZED) {
                    if (!isPlaying) {
                        audioTrack?.play()
                        isPlaying = true
                    }
                    
                    audioTrack?.write(audioData, 0, audioData.size)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error playing audio", e)
            }
        }
    }
    
    fun stopPlaying() {
        isPlaying = false
        audioTrack?.stop()
        audioTrack?.release()
        audioTrack = null
        
        Log.d(TAG, "Playback stopped")
    }
    
    fun cleanup() {
        stopRecording()
        stopPlaying()
        job.cancel()
    }
    
    // 压缩音频数据（简单的降采样）
    fun compressAudio(audioData: ByteArray, compressionRatio: Int = 2): ByteArray {
        if (compressionRatio <= 1) return audioData
        
        val compressedSize = audioData.size / compressionRatio
        val compressed = ByteArray(compressedSize)
        
        for (i in compressed.indices) {
            compressed[i] = audioData[i * compressionRatio]
        }
        
        return compressed
    }
    
    // 音频数据转换为适合传输的格式
    fun encodeAudioForTransmission(audioData: ByteArray): ByteArray {
        // 简单的音频编码，实际项目中可以使用更复杂的编码算法
        val compressed = compressAudio(audioData, 2)
        return compressed
    }
    
    // 解码接收到的音频数据
    fun decodeAudioFromTransmission(encodedData: ByteArray): ByteArray {
        // 简单的解码，与编码对应
        val decoded = ByteArray(encodedData.size * 2)
        for (i in encodedData.indices) {
            decoded[i * 2] = encodedData[i]
            if (i * 2 + 1 < decoded.size) {
                decoded[i * 2 + 1] = encodedData[i]
            }
        }
        return decoded
    }
}