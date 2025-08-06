package com.walkietalkie.app.bluetooth

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothServerSocket
import android.bluetooth.BluetoothSocket
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.util.Log
import androidx.core.app.ActivityCompat
import kotlinx.coroutines.*
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.*
import kotlin.coroutines.CoroutineContext

data class BluetoothDeviceInfo(
    val address: String,
    val name: String?
)

class BluetoothManager(private val context: Context) : CoroutineScope {
    
    companion object {
        private const val TAG = "BluetoothManager"
        private const val SERVICE_UUID = "00001101-0000-1000-8000-00805F9B34FB"
        private const val SERVICE_NAME = "WalkieTalkieService"
    }
    
    private val job = SupervisorJob()
    override val coroutineContext: CoroutineContext = Dispatchers.IO + job
    
    private val bluetoothAdapter: BluetoothAdapter? = BluetoothAdapter.getDefaultAdapter()
    private var serverSocket: BluetoothServerSocket? = null
    private var clientSocket: BluetoothSocket? = null
    private val connectedSockets = mutableMapOf<String, BluetoothSocket>()
    
    private var isDiscovering = false
    private var isServerRunning = false
    
    // 回调接口
    private var onDeviceDiscovered: ((BluetoothDevice) -> Unit)? = null
    private var onDeviceConnected: ((BluetoothDevice) -> Unit)? = null
    private var onDeviceDisconnected: ((BluetoothDevice) -> Unit)? = null
    private var onAudioDataReceived: ((ByteArray, String) -> Unit)? = null
    private var onConnectionError: ((String) -> Unit)? = null
    
    // 蓝牙设备发现广播接收器
    private val bluetoothReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                BluetoothDevice.ACTION_FOUND -> {
                    val device: BluetoothDevice? = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
                    device?.let {
                        Log.d(TAG, "Device found: ${it.name} - ${it.address}")
                        onDeviceDiscovered?.invoke(it)
                    }
                }
                BluetoothAdapter.ACTION_DISCOVERY_FINISHED -> {
                    Log.d(TAG, "Discovery finished")
                    isDiscovering = false
                }
            }
        }
    }
    
    init {
        registerBluetoothReceiver()
        startBluetoothServer()
    }
    
    private fun registerBluetoothReceiver() {
        val filter = IntentFilter().apply {
            addAction(BluetoothDevice.ACTION_FOUND)
            addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
        }
        context.registerReceiver(bluetoothReceiver, filter)
    }
    
    // 设置回调监听器
    fun setOnDeviceDiscoveredListener(listener: (BluetoothDevice) -> Unit) {
        onDeviceDiscovered = listener
    }
    
    fun setOnDeviceConnectedListener(listener: (BluetoothDevice) -> Unit) {
        onDeviceConnected = listener
    }
    
    fun setOnDeviceDisconnectedListener(listener: (BluetoothDevice) -> Unit) {
        onDeviceDisconnected = listener
    }
    
    fun setOnAudioDataReceivedListener(listener: (ByteArray, String) -> Unit) {
        onAudioDataReceived = listener
    }
    
    fun setOnConnectionErrorListener(listener: (String) -> Unit) {
        onConnectionError = listener
    }
    
    // 检查蓝牙权限
    private fun hasBluetoothPermissions(): Boolean {
        return ActivityCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED &&
                ActivityCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_SCAN) == PackageManager.PERMISSION_GRANTED
    }
    
    // 检查蓝牙是否可用
    fun isBluetoothAvailable(): Boolean {
        return bluetoothAdapter != null && bluetoothAdapter.isEnabled
    }
    
    // 开始设备发现
    fun startDiscovery() {
        if (!isBluetoothAvailable()) {
            onConnectionError?.invoke("Bluetooth is not available or enabled")
            return
        }
        
        if (!hasBluetoothPermissions()) {
            onConnectionError?.invoke("Bluetooth permissions not granted")
            return
        }
        
        if (isDiscovering) {
            bluetoothAdapter?.cancelDiscovery()
        }
        
        isDiscovering = bluetoothAdapter?.startDiscovery() ?: false
        if (isDiscovering) {
            Log.d(TAG, "Started device discovery")
        } else {
            Log.e(TAG, "Failed to start device discovery")
        }
    }
    
    // 停止设备发现
    fun stopDiscovery() {
        if (isDiscovering && bluetoothAdapter?.isDiscovering == true) {
            bluetoothAdapter.cancelDiscovery()
            isDiscovering = false
            Log.d(TAG, "Stopped device discovery")
        }
    }
    
    // 启动蓝牙服务器
    private fun startBluetoothServer() {
        if (!isBluetoothAvailable() || !hasBluetoothPermissions()) {
            return
        }
        
        launch {
            try {
                serverSocket = bluetoothAdapter?.listenUsingRfcommWithServiceRecord(
                    SERVICE_NAME,
                    UUID.fromString(SERVICE_UUID)
                )
                
                isServerRunning = true
                Log.d(TAG, "Bluetooth server started")
                
                while (isServerRunning && serverSocket != null) {
                    try {
                        val socket = serverSocket?.accept()
                        socket?.let {
                            handleNewConnection(it)
                        }
                    } catch (e: IOException) {
                        if (isServerRunning) {
                            Log.e(TAG, "Server socket accept failed", e)
                        }
                        break
                    }
                }
            } catch (e: IOException) {
                Log.e(TAG, "Failed to start Bluetooth server", e)
                onConnectionError?.invoke("Failed to start Bluetooth server: ${e.message}")
            }
        }
    }
    
    // 连接到指定设备
    fun connectToDevice(deviceAddress: String) {
        if (!isBluetoothAvailable() || !hasBluetoothPermissions()) {
            return
        }
        
        launch {
            try {
                val device = bluetoothAdapter?.getRemoteDevice(deviceAddress)
                if (device == null) {
                    onConnectionError?.invoke("Device not found: $deviceAddress")
                    return@launch
                }
                
                // 停止发现以提高连接性能
                bluetoothAdapter?.cancelDiscovery()
                
                val socket = device.createRfcommSocketToServiceRecord(UUID.fromString(SERVICE_UUID))
                
                try {
                    socket.connect()
                    handleNewConnection(socket)
                    Log.d(TAG, "Connected to device: ${device.name} - ${device.address}")
                } catch (e: IOException) {
                    Log.e(TAG, "Failed to connect to device", e)
                    onConnectionError?.invoke("Failed to connect to device: ${e.message}")
                    try {
                        socket.close()
                    } catch (closeException: IOException) {
                        Log.e(TAG, "Failed to close socket", closeException)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error connecting to device", e)
                onConnectionError?.invoke("Error connecting to device: ${e.message}")
            }
        }
    }
    
    // 处理新连接
    private fun handleNewConnection(socket: BluetoothSocket) {
        val device = socket.remoteDevice
        val deviceAddress = device.address
        
        connectedSockets[deviceAddress] = socket
        onDeviceConnected?.invoke(device)
        
        // 启动数据接收线程
        launch {
            handleDataReceiving(socket, deviceAddress)
        }
    }
    
    // 处理数据接收
    private suspend fun handleDataReceiving(socket: BluetoothSocket, deviceAddress: String) = withContext(Dispatchers.IO) {
        val inputStream = socket.inputStream
        val buffer = ByteArray(1024)
        
        try {
            while (socket.isConnected && !socket.isClosed) {
                val bytesRead = inputStream.read(buffer)
                if (bytesRead > 0) {
                    val audioData = buffer.copyOf(bytesRead)
                    onAudioDataReceived?.invoke(audioData, deviceAddress)
                }
            }
        } catch (e: IOException) {
            Log.e(TAG, "Error reading data from device $deviceAddress", e)
        } finally {
            handleDeviceDisconnection(deviceAddress)
        }
    }
    
    // 发送音频数据到所有连接的设备
    fun sendAudioData(audioData: ByteArray) {
        launch {
            val disconnectedDevices = mutableListOf<String>()
            
            connectedSockets.forEach { (deviceAddress, socket) ->
                try {
                    if (socket.isConnected && !socket.isClosed) {
                        val outputStream = socket.outputStream
                        outputStream.write(audioData)
                        outputStream.flush()
                    } else {
                        disconnectedDevices.add(deviceAddress)
                    }
                } catch (e: IOException) {
                    Log.e(TAG, "Error sending data to device $deviceAddress", e)
                    disconnectedDevices.add(deviceAddress)
                }
            }
            
            // 清理断开的连接
            disconnectedDevices.forEach { deviceAddress ->
                handleDeviceDisconnection(deviceAddress)
            }
        }
    }
    
    // 断开特定设备
    fun disconnectDevice(deviceAddress: String) {
        connectedSockets[deviceAddress]?.let { socket ->
            try {
                socket.close()
            } catch (e: IOException) {
                Log.e(TAG, "Error closing socket for device $deviceAddress", e)
            }
        }
        handleDeviceDisconnection(deviceAddress)
    }
    
    // 断开所有设备
    fun disconnectAll() {
        connectedSockets.keys.toList().forEach { deviceAddress ->
            disconnectDevice(deviceAddress)
        }
    }
    
    // 处理设备断开连接
    private fun handleDeviceDisconnection(deviceAddress: String) {
        connectedSockets.remove(deviceAddress)?.let { socket ->
            val device = socket.remoteDevice
            onDeviceDisconnected?.invoke(device)
            Log.d(TAG, "Device disconnected: ${device.name} - $deviceAddress")
        }
    }
    
    // 获取已配对的设备
    fun getPairedDevices(): Set<BluetoothDevice> {
        return if (isBluetoothAvailable() && hasBluetoothPermissions()) {
            bluetoothAdapter?.bondedDevices ?: emptySet()
        } else {
            emptySet()
        }
    }
    
    // 清理资源
    fun cleanup() {
        try {
            context.unregisterReceiver(bluetoothReceiver)
        } catch (e: IllegalArgumentException) {
            Log.w(TAG, "Receiver not registered", e)
        }
        
        stopDiscovery()
        disconnectAll()
        
        isServerRunning = false
        serverSocket?.close()
        serverSocket = null
        
        job.cancel()
        Log.d(TAG, "Bluetooth manager cleaned up")
    }
}