package com.walkietalkie.app

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioManager
import android.media.MediaRecorder
import android.media.MediaPlayer
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.walkietalkie.app.databinding.ActivityMainBinding
import com.walkietalkie.app.service.BluetoothService
import com.walkietalkie.app.service.NetworkService
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException

class MainActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityMainBinding
    private lateinit var bluetoothAdapter: BluetoothAdapter
    private lateinit var audioManager: AudioManager
    private var mediaRecorder: MediaRecorder? = null
    private var mediaPlayer: MediaPlayer? = null
    private var isRecording = false
    private var isConnected = false
    private var connectionType = ConnectionType.NONE
    
    private val PERMISSIONS = arrayOf(
        Manifest.permission.RECORD_AUDIO,
        Manifest.permission.BLUETOOTH,
        Manifest.permission.BLUETOOTH_ADMIN,
        Manifest.permission.BLUETOOTH_CONNECT,
        Manifest.permission.BLUETOOTH_SCAN,
        Manifest.permission.ACCESS_FINE_LOCATION,
        Manifest.permission.ACCESS_COARSE_LOCATION
    )
    
    private val PERMISSION_REQUEST_CODE = 123
    
    enum class ConnectionType {
        NONE, BLUETOOTH, NETWORK
    }
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        initializeComponents()
        setupUI()
        checkPermissions()
    }
    
    private fun initializeComponents() {
        val bluetoothManager = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
        bluetoothAdapter = bluetoothManager.adapter
        audioManager = getSystemService(Context.AUDIO_SERVICE) as AudioManager
    }
    
    private fun setupUI() {
        // 蓝牙连接按钮
        binding.btnBluetoothConnect.setOnClickListener {
            if (connectionType == ConnectionType.BLUETOOTH) {
                disconnectBluetooth()
            } else {
                connectBluetooth()
            }
        }
        
        // 网络连接按钮
        binding.btnNetworkConnect.setOnClickListener {
            if (connectionType == ConnectionType.NETWORK) {
                disconnectNetwork()
            } else {
                connectNetwork()
            }
        }
        
        // 对讲按钮
        binding.btnTalk.setOnTouchListener { _, event ->
            when (event.action) {
                android.view.MotionEvent.ACTION_DOWN -> {
                    startRecording()
                    true
                }
                android.view.MotionEvent.ACTION_UP -> {
                    stopRecording()
                    true
                }
                else -> false
            }
        }
        
        // 设置音频模式
        audioManager.mode = AudioManager.MODE_IN_COMMUNICATION
        audioManager.isSpeakerphoneOn = true
    }
    
    private fun checkPermissions() {
        val permissionsToRequest = mutableListOf<String>()
        
        for (permission in PERMISSIONS) {
            if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) {
                permissionsToRequest.add(permission)
            }
        }
        
        if (permissionsToRequest.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, permissionsToRequest.toTypedArray(), PERMISSION_REQUEST_CODE)
        }
    }
    
    private fun connectBluetooth() {
        if (!bluetoothAdapter.isEnabled) {
            val enableBtIntent = Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE)
            startActivityForResult(enableBtIntent, REQUEST_ENABLE_BT)
            return
        }
        
        // 启动蓝牙服务
        val intent = Intent(this, BluetoothService::class.java)
        startService(intent)
        
        connectionType = ConnectionType.BLUETOOTH
        updateConnectionStatus()
        Toast.makeText(this, "蓝牙连接已启动", Toast.LENGTH_SHORT).show()
    }
    
    private fun disconnectBluetooth() {
        val intent = Intent(this, BluetoothService::class.java)
        stopService(intent)
        
        connectionType = ConnectionType.NONE
        updateConnectionStatus()
        Toast.makeText(this, "蓝牙连接已断开", Toast.LENGTH_SHORT).show()
    }
    
    private fun connectNetwork() {
        // 启动网络服务
        val intent = Intent(this, NetworkService::class.java)
        startService(intent)
        
        connectionType = ConnectionType.NETWORK
        updateConnectionStatus()
        Toast.makeText(this, "网络连接已启动", Toast.LENGTH_SHORT).show()
    }
    
    private fun disconnectNetwork() {
        val intent = Intent(this, NetworkService::class.java)
        stopService(intent)
        
        connectionType = ConnectionType.NONE
        updateConnectionStatus()
        Toast.makeText(this, "网络连接已断开", Toast.LENGTH_SHORT).show()
    }
    
    private fun updateConnectionStatus() {
        when (connectionType) {
            ConnectionType.BLUETOOTH -> {
                binding.btnBluetoothConnect.text = "断开蓝牙"
                binding.btnNetworkConnect.text = "连接网络"
                binding.statusText.text = "状态: 蓝牙连接"
                binding.btnTalk.isEnabled = true
            }
            ConnectionType.NETWORK -> {
                binding.btnBluetoothConnect.text = "连接蓝牙"
                binding.btnNetworkConnect.text = "断开网络"
                binding.statusText.text = "状态: 网络连接"
                binding.btnTalk.isEnabled = true
            }
            ConnectionType.NONE -> {
                binding.btnBluetoothConnect.text = "连接蓝牙"
                binding.btnNetworkConnect.text = "连接网络"
                binding.statusText.text = "状态: 未连接"
                binding.btnTalk.isEnabled = false
            }
        }
    }
    
    private fun startRecording() {
        if (isRecording) return
        
        try {
            val audioFile = File(cacheDir, "audio_message.wav")
            
            mediaRecorder = MediaRecorder().apply {
                setAudioSource(MediaRecorder.AudioSource.MIC)
                setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                setOutputFile(audioFile.absolutePath)
                prepare()
                start()
            }
            
            isRecording = true
            binding.btnTalk.text = "松开停止"
            binding.recordingIndicator.visibility = View.VISIBLE
            
        } catch (e: IOException) {
            Toast.makeText(this, "录音失败: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }
    
    private fun stopRecording() {
        if (!isRecording) return
        
        try {
            mediaRecorder?.apply {
                stop()
                release()
            }
            mediaRecorder = null
            
            isRecording = false
            binding.btnTalk.text = "按住说话"
            binding.recordingIndicator.visibility = View.GONE
            
            // 发送录音文件
            sendAudioMessage()
            
        } catch (e: Exception) {
            Toast.makeText(this, "停止录音失败: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }
    
    private fun sendAudioMessage() {
        val audioFile = File(cacheDir, "audio_message.wav")
        if (!audioFile.exists()) return
        
        when (connectionType) {
            ConnectionType.BLUETOOTH -> {
                // 通过蓝牙发送
                val intent = Intent(this, BluetoothService::class.java)
                intent.action = "SEND_AUDIO"
                intent.putExtra("audio_file", audioFile.absolutePath)
                startService(intent)
            }
            ConnectionType.NETWORK -> {
                // 通过网络发送
                val intent = Intent(this, NetworkService::class.java)
                intent.action = "SEND_AUDIO"
                intent.putExtra("audio_file", audioFile.absolutePath)
                startService(intent)
            }
            else -> {
                Toast.makeText(this, "请先连接设备", Toast.LENGTH_SHORT).show()
            }
        }
    }
    
    fun playReceivedAudio(audioData: ByteArray) {
        try {
            val tempFile = File(cacheDir, "received_audio.wav")
            FileOutputStream(tempFile).use { it.write(audioData) }
            
            mediaPlayer = MediaPlayer().apply {
                setDataSource(tempFile.absolutePath)
                prepare()
                start()
            }
            
            Toast.makeText(this, "播放接收到的音频", Toast.LENGTH_SHORT).show()
            
        } catch (e: Exception) {
            Toast.makeText(this, "播放音频失败: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }
    
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        
        if (requestCode == PERMISSION_REQUEST_CODE) {
            var allGranted = true
            for (result in grantResults) {
                if (result != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false
                    break
                }
            }
            
            if (!allGranted) {
                Toast.makeText(this, "需要所有权限才能正常使用对讲机功能", Toast.LENGTH_LONG).show()
            }
        }
    }
    
    override fun onDestroy() {
        super.onDestroy()
        mediaRecorder?.release()
        mediaPlayer?.release()
    }
    
    companion object {
        private const val REQUEST_ENABLE_BT = 1
    }
}