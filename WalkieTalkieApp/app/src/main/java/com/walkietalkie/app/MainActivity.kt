package com.walkietalkie.app

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.MotionEvent
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import com.walkietalkie.app.audio.AudioManager
import com.walkietalkie.app.connection.ConnectionManager
import com.walkietalkie.app.connection.ConnectionStatus
import com.walkietalkie.app.connection.ConnectionType
import com.walkietalkie.app.connection.Device
import com.walkietalkie.app.databinding.ActivityMainBinding
import com.walkietalkie.app.ui.DeviceAdapter
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    
    companion object {
        private const val TAG = "MainActivity"
        private const val REQUEST_PERMISSIONS = 1001
    }
    
    private lateinit var binding: ActivityMainBinding
    private lateinit var audioManager: AudioManager
    private lateinit var connectionManager: ConnectionManager
    private lateinit var deviceAdapter: DeviceAdapter
    
    private val discoveredDevices = mutableListOf<Device>()
    private val connectedDevices = mutableListOf<Device>()
    
    private var isPushToTalkPressed = false
    
    // 权限请求启动器
    private val requestBluetoothPermissions = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val allGranted = permissions.all { it.value }
        if (allGranted) {
            initializeManagers()
        } else {
            Toast.makeText(this, "需要蓝牙权限才能使用对讲功能", Toast.LENGTH_LONG).show()
        }
    }
    
    private val requestAudioPermissions = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            initializeManagers()
        } else {
            Toast.makeText(this, "需要麦克风权限才能使用对讲功能", Toast.LENGTH_LONG).show()
        }
    }
    
    private val requestLocationPermissions = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val allGranted = permissions.all { it.value }
        if (allGranted) {
            initializeManagers()
        } else {
            Toast.makeText(this, "需要位置权限才能扫描蓝牙设备", Toast.LENGTH_LONG).show()
        }
    }
    
    private val enableBluetoothLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == RESULT_OK) {
            initializeManagers()
        } else {
            Toast.makeText(this, "需要启用蓝牙才能使用对讲功能", Toast.LENGTH_LONG).show()
        }
    }
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        setupUI()
        checkAndRequestPermissions()
    }
    
    private fun setupUI() {
        // 设置设备列表适配器
        deviceAdapter = DeviceAdapter { device ->
            connectToDevice(device)
        }
        binding.recyclerViewDevices.adapter = deviceAdapter
        
        // 设置按钮点击事件
        binding.buttonBluetoothScan.setOnClickListener {
            startBluetoothDiscovery()
        }
        
        binding.buttonNetworkServer.setOnClickListener {
            startNetworkServer()
        }
        
        binding.buttonNetworkClient.setOnClickListener {
            connectToNetworkServer()
        }
        
        binding.buttonDisconnectAll.setOnClickListener {
            disconnectAll()
        }
        
        // 设置Push-to-Talk按钮
        binding.buttonPushToTalk.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    if (!isPushToTalkPressed) {
                        startTalking()
                        isPushToTalkPressed = true
                    }
                    true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (isPushToTalkPressed) {
                        stopTalking()
                        isPushToTalkPressed = false
                    }
                    true
                }
                else -> false
            }
        }
        
        // 更新UI状态
        updateConnectionStatus(ConnectionStatus.DISCONNECTED)
    }
    
    private fun checkAndRequestPermissions() {
        val permissionsToRequest = mutableListOf<String>()
        
        // 检查音频权限
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) 
            != PackageManager.PERMISSION_GRANTED) {
            permissionsToRequest.add(Manifest.permission.RECORD_AUDIO)
        }
        
        // 检查蓝牙权限（Android 12+）
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val bluetoothPermissions = arrayOf(
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT,
                Manifest.permission.BLUETOOTH_ADVERTISE
            )
            bluetoothPermissions.forEach { permission ->
                if (ContextCompat.checkSelfPermission(this, permission) 
                    != PackageManager.PERMISSION_GRANTED) {
                    permissionsToRequest.add(permission)
                }
            }
        } else {
            // Android 11及以下版本的蓝牙权限
            val bluetoothPermissions = arrayOf(
                Manifest.permission.BLUETOOTH,
                Manifest.permission.BLUETOOTH_ADMIN,
                Manifest.permission.ACCESS_COARSE_LOCATION,
                Manifest.permission.ACCESS_FINE_LOCATION
            )
            bluetoothPermissions.forEach { permission ->
                if (ContextCompat.checkSelfPermission(this, permission) 
                    != PackageManager.PERMISSION_GRANTED) {
                    permissionsToRequest.add(permission)
                }
            }
        }
        
        if (permissionsToRequest.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this,
                permissionsToRequest.toTypedArray(),
                REQUEST_PERMISSIONS
            )
        } else {
            checkBluetoothAndInitialize()
        }
    }
    
    private fun checkBluetoothAndInitialize() {
        val bluetoothAdapter = BluetoothAdapter.getDefaultAdapter()
        if (bluetoothAdapter != null && !bluetoothAdapter.isEnabled) {
            val enableBtIntent = Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE)
            enableBluetoothLauncher.launch(enableBtIntent)
        } else {
            initializeManagers()
        }
    }
    
    private fun initializeManagers() {
        try {
            audioManager = AudioManager(this)
            connectionManager = ConnectionManager(this)
            
            setupConnectionCallbacks()
            setupAudioCallbacks()
            
            Log.d(TAG, "Managers initialized successfully")
            Toast.makeText(this, "对讲机已就绪", Toast.LENGTH_SHORT).show()
        } catch (e: Exception) {
            Log.e(TAG, "Failed to initialize managers", e)
            Toast.makeText(this, "初始化失败: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }
    
    private fun setupConnectionCallbacks() {
        connectionManager.setOnDeviceDiscoveredListener { device ->
            runOnUiThread {
                if (!discoveredDevices.any { it.id == device.id }) {
                    discoveredDevices.add(device)
                    deviceAdapter.updateDevices(discoveredDevices)
                }
            }
        }
        
        connectionManager.setOnDeviceConnectedListener { device ->
            runOnUiThread {
                connectedDevices.add(device)
                updateConnectedDevicesDisplay()
                Toast.makeText(this, "已连接到 ${device.name}", Toast.LENGTH_SHORT).show()
            }
        }
        
        connectionManager.setOnDeviceDisconnectedListener { device ->
            runOnUiThread {
                connectedDevices.removeAll { it.id == device.id }
                updateConnectedDevicesDisplay()
                Toast.makeText(this, "${device.name} 已断开连接", Toast.LENGTH_SHORT).show()
            }
        }
        
        connectionManager.setOnConnectionStatusChangedListener { status ->
            runOnUiThread {
                updateConnectionStatus(status)
            }
        }
        
        connectionManager.setOnAudioDataReceivedListener { audioData, deviceId ->
            // 播放接收到的音频数据
            val decodedAudio = audioManager.decodeAudioFromTransmission(audioData)
            audioManager.playAudio(decodedAudio)
        }
    }
    
    private fun setupAudioCallbacks() {
        audioManager.setOnAudioDataReceivedListener { audioData ->
            // 编码并发送音频数据
            val encodedAudio = audioManager.encodeAudioForTransmission(audioData)
            connectionManager.sendAudioData(encodedAudio)
        }
    }
    
    private fun startBluetoothDiscovery() {
        discoveredDevices.clear()
        deviceAdapter.updateDevices(discoveredDevices)
        connectionManager.startBluetoothDiscovery()
        binding.textViewStatus.text = "正在扫描蓝牙设备..."
    }
    
    private fun startNetworkServer() {
        lifecycleScope.launch {
            connectionManager.startNetworkServer()
        }
        binding.textViewStatus.text = "正在启动网络服务器..."
    }
    
    private fun connectToNetworkServer() {
        val serverIp = binding.editTextServerIp.text.toString().trim()
        if (serverIp.isEmpty()) {
            Toast.makeText(this, "请输入服务器IP地址", Toast.LENGTH_SHORT).show()
            return
        }
        
        lifecycleScope.launch {
            connectionManager.connectToNetworkServer(serverIp)
        }
        binding.textViewStatus.text = "正在连接到服务器..."
    }
    
    private fun connectToDevice(device: Device) {
        when (device.type) {
            ConnectionType.BLUETOOTH -> {
                connectionManager.connectBluetoothDevice(device.id)
            }
            ConnectionType.NETWORK -> {
                // 网络设备连接已在发现时处理
            }
            ConnectionType.NONE -> {
                // 不应该发生
            }
        }
        binding.textViewStatus.text = "正在连接到 ${device.name}..."
    }
    
    private fun disconnectAll() {
        connectionManager.disconnectAll()
        connectedDevices.clear()
        updateConnectedDevicesDisplay()
        binding.textViewStatus.text = "已断开所有连接"
    }
    
    private fun startTalking() {
        if (connectionManager.hasActiveConnection()) {
            audioManager.startRecording()
            binding.buttonPushToTalk.text = "正在通话..."
            binding.buttonPushToTalk.setBackgroundColor(
                ContextCompat.getColor(this, android.R.color.holo_red_light)
            )
        } else {
            Toast.makeText(this, "没有可用的连接", Toast.LENGTH_SHORT).show()
        }
    }
    
    private fun stopTalking() {
        audioManager.stopRecording()
        binding.buttonPushToTalk.text = "按住通话"
        binding.buttonPushToTalk.setBackgroundColor(
            ContextCompat.getColor(this, android.R.color.holo_green_light)
        )
    }
    
    private fun updateConnectionStatus(status: ConnectionStatus) {
        val statusText = when (status) {
            ConnectionStatus.DISCONNECTED -> "未连接"
            ConnectionStatus.CONNECTING -> "连接中..."
            ConnectionStatus.CONNECTED -> "已连接"
            ConnectionStatus.ERROR -> "连接错误"
        }
        
        binding.textViewConnectionStatus.text = "状态: $statusText"
        
        // 根据连接状态启用/禁用按钮
        val isConnected = status == ConnectionStatus.CONNECTED
        binding.buttonPushToTalk.isEnabled = isConnected
        
        if (!isConnected) {
            binding.buttonPushToTalk.setBackgroundColor(
                ContextCompat.getColor(this, android.R.color.darker_gray)
            )
        } else {
            binding.buttonPushToTalk.setBackgroundColor(
                ContextCompat.getColor(this, android.R.color.holo_green_light)
            )
        }
    }
    
    private fun updateConnectedDevicesDisplay() {
        val deviceNames = connectedDevices.joinToString(", ") { it.name }
        binding.textViewConnectedDevices.text = if (deviceNames.isNotEmpty()) {
            "已连接设备: $deviceNames"
        } else {
            "没有连接的设备"
        }
    }
    
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        
        if (requestCode == REQUEST_PERMISSIONS) {
            val allGranted = grantResults.all { it == PackageManager.PERMISSION_GRANTED }
            if (allGranted) {
                checkBluetoothAndInitialize()
            } else {
                Toast.makeText(this, "需要所有权限才能正常使用对讲功能", Toast.LENGTH_LONG).show()
            }
        }
    }
    
    override fun onDestroy() {
        super.onDestroy()
        audioManager.cleanup()
        connectionManager.cleanup()
    }
}