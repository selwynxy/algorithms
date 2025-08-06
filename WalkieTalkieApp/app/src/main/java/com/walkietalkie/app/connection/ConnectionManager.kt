package com.walkietalkie.app.connection

import android.content.Context
import android.util.Log
import com.walkietalkie.app.bluetooth.BluetoothManager
import com.walkietalkie.app.network.NetworkManager
import kotlinx.coroutines.*
import kotlin.coroutines.CoroutineContext

enum class ConnectionType {
    BLUETOOTH, NETWORK, NONE
}

enum class ConnectionStatus {
    DISCONNECTED, CONNECTING, CONNECTED, ERROR
}

data class Device(
    val id: String,
    val name: String,
    val type: ConnectionType,
    val isConnected: Boolean = false
)

class ConnectionManager(private val context: Context) : CoroutineScope {
    
    companion object {
        private const val TAG = "ConnectionManager"
    }
    
    private val job = SupervisorJob()
    override val coroutineContext: CoroutineContext = Dispatchers.Main + job
    
    private val bluetoothManager = BluetoothManager(context)
    private val networkManager = NetworkManager(context)
    
    private var currentConnectionType = ConnectionType.NONE
    private var connectionStatus = ConnectionStatus.DISCONNECTED
    
    private val connectedDevices = mutableListOf<Device>()
    
    // 回调接口
    private var onDeviceDiscovered: ((Device) -> Unit)? = null
    private var onDeviceConnected: ((Device) -> Unit)? = null
    private var onDeviceDisconnected: ((Device) -> Unit)? = null
    private var onConnectionStatusChanged: ((ConnectionStatus) -> Unit)? = null
    private var onAudioDataReceived: ((ByteArray, String) -> Unit)? = null
    
    init {
        setupBluetoothCallbacks()
        setupNetworkCallbacks()
    }
    
    private fun setupBluetoothCallbacks() {
        bluetoothManager.setOnDeviceDiscoveredListener { bluetoothDevice ->
            val device = Device(
                id = bluetoothDevice.address,
                name = bluetoothDevice.name ?: "Unknown Device",
                type = ConnectionType.BLUETOOTH
            )
            onDeviceDiscovered?.invoke(device)
        }
        
        bluetoothManager.setOnDeviceConnectedListener { bluetoothDevice ->
            val device = Device(
                id = bluetoothDevice.address,
                name = bluetoothDevice.name ?: "Unknown Device",
                type = ConnectionType.BLUETOOTH,
                isConnected = true
            )
            connectedDevices.add(device)
            onDeviceConnected?.invoke(device)
            updateConnectionStatus(ConnectionStatus.CONNECTED)
        }
        
        bluetoothManager.setOnDeviceDisconnectedListener { bluetoothDevice ->
            val device = connectedDevices.find { it.id == bluetoothDevice.address }
            device?.let {
                connectedDevices.remove(it)
                onDeviceDisconnected?.invoke(it)
            }
            if (connectedDevices.isEmpty()) {
                updateConnectionStatus(ConnectionStatus.DISCONNECTED)
            }
        }
        
        bluetoothManager.setOnAudioDataReceivedListener { audioData, deviceId ->
            onAudioDataReceived?.invoke(audioData, deviceId)
        }
    }
    
    private fun setupNetworkCallbacks() {
        networkManager.setOnClientConnectedListener { clientInfo ->
            val device = Device(
                id = clientInfo.id,
                name = clientInfo.name,
                type = ConnectionType.NETWORK,
                isConnected = true
            )
            connectedDevices.add(device)
            onDeviceConnected?.invoke(device)
            updateConnectionStatus(ConnectionStatus.CONNECTED)
        }
        
        networkManager.setOnClientDisconnectedListener { clientInfo ->
            val device = connectedDevices.find { it.id == clientInfo.id }
            device?.let {
                connectedDevices.remove(it)
                onDeviceDisconnected?.invoke(it)
            }
            if (connectedDevices.isEmpty()) {
                updateConnectionStatus(ConnectionStatus.DISCONNECTED)
            }
        }
        
        networkManager.setOnAudioDataReceivedListener { audioData, clientId ->
            onAudioDataReceived?.invoke(audioData, clientId)
        }
    }
    
    // 设置回调监听器
    fun setOnDeviceDiscoveredListener(listener: (Device) -> Unit) {
        onDeviceDiscovered = listener
    }
    
    fun setOnDeviceConnectedListener(listener: (Device) -> Unit) {
        onDeviceConnected = listener
    }
    
    fun setOnDeviceDisconnectedListener(listener: (Device) -> Unit) {
        onDeviceDisconnected = listener
    }
    
    fun setOnConnectionStatusChangedListener(listener: (ConnectionStatus) -> Unit) {
        onConnectionStatusChanged = listener
    }
    
    fun setOnAudioDataReceivedListener(listener: (ByteArray, String) -> Unit) {
        onAudioDataReceived = listener
    }
    
    // 开始蓝牙发现
    fun startBluetoothDiscovery() {
        currentConnectionType = ConnectionType.BLUETOOTH
        updateConnectionStatus(ConnectionStatus.CONNECTING)
        bluetoothManager.startDiscovery()
    }
    
    // 停止蓝牙发现
    fun stopBluetoothDiscovery() {
        bluetoothManager.stopDiscovery()
    }
    
    // 连接蓝牙设备
    fun connectBluetoothDevice(deviceId: String) {
        updateConnectionStatus(ConnectionStatus.CONNECTING)
        bluetoothManager.connectToDevice(deviceId)
    }
    
    // 启动网络服务器
    fun startNetworkServer(port: Int = 8888) {
        currentConnectionType = ConnectionType.NETWORK
        updateConnectionStatus(ConnectionStatus.CONNECTING)
        launch {
            try {
                networkManager.startServer(port)
                Log.d(TAG, "Network server started on port $port")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to start network server", e)
                updateConnectionStatus(ConnectionStatus.ERROR)
            }
        }
    }
    
    // 连接到网络服务器
    fun connectToNetworkServer(serverIp: String, port: Int = 8888) {
        currentConnectionType = ConnectionType.NETWORK
        updateConnectionStatus(ConnectionStatus.CONNECTING)
        launch {
            try {
                networkManager.connectToServer(serverIp, port)
                Log.d(TAG, "Connected to network server $serverIp:$port")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to connect to network server", e)
                updateConnectionStatus(ConnectionStatus.ERROR)
            }
        }
    }
    
    // 发送音频数据
    fun sendAudioData(audioData: ByteArray) {
        when (currentConnectionType) {
            ConnectionType.BLUETOOTH -> {
                bluetoothManager.sendAudioData(audioData)
            }
            ConnectionType.NETWORK -> {
                networkManager.sendAudioData(audioData)
            }
            ConnectionType.NONE -> {
                Log.w(TAG, "No active connection to send audio data")
            }
        }
    }
    
    // 断开所有连接
    fun disconnectAll() {
        bluetoothManager.disconnectAll()
        networkManager.disconnectAll()
        connectedDevices.clear()
        updateConnectionStatus(ConnectionStatus.DISCONNECTED)
        currentConnectionType = ConnectionType.NONE
    }
    
    // 断开特定设备
    fun disconnectDevice(deviceId: String) {
        val device = connectedDevices.find { it.id == deviceId }
        device?.let {
            when (it.type) {
                ConnectionType.BLUETOOTH -> {
                    bluetoothManager.disconnectDevice(deviceId)
                }
                ConnectionType.NETWORK -> {
                    networkManager.disconnectClient(deviceId)
                }
                ConnectionType.NONE -> {}
            }
        }
    }
    
    private fun updateConnectionStatus(status: ConnectionStatus) {
        connectionStatus = status
        onConnectionStatusChanged?.invoke(status)
    }
    
    // 获取当前连接状态
    fun getConnectionStatus(): ConnectionStatus = connectionStatus
    
    // 获取当前连接类型
    fun getCurrentConnectionType(): ConnectionType = currentConnectionType
    
    // 获取已连接的设备列表
    fun getConnectedDevices(): List<Device> = connectedDevices.toList()
    
    // 检查是否有活跃连接
    fun hasActiveConnection(): Boolean = connectedDevices.isNotEmpty()
    
    // 清理资源
    fun cleanup() {
        disconnectAll()
        bluetoothManager.cleanup()
        networkManager.cleanup()
        job.cancel()
    }
}