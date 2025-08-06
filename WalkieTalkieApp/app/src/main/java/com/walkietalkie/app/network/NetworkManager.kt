package com.walkietalkie.app.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.util.Log
import kotlinx.coroutines.*
import java.io.*
import java.net.*
import java.util.concurrent.ConcurrentHashMap
import kotlin.coroutines.CoroutineContext

data class ClientInfo(
    val id: String,
    val name: String,
    val socket: Socket
)

class NetworkManager(private val context: Context) : CoroutineScope {
    
    companion object {
        private const val TAG = "NetworkManager"
        private const val DEFAULT_PORT = 8888
        private const val BUFFER_SIZE = 1024
        private const val CONNECTION_TIMEOUT = 10000 // 10 seconds
    }
    
    private val job = SupervisorJob()
    override val coroutineContext: CoroutineContext = Dispatchers.IO + job
    
    private var serverSocket: ServerSocket? = null
    private var clientSocket: Socket? = null
    private val connectedClients = ConcurrentHashMap<String, ClientInfo>()
    
    private var isServerRunning = false
    private var isClientConnected = false
    
    // 回调接口
    private var onClientConnected: ((ClientInfo) -> Unit)? = null
    private var onClientDisconnected: ((ClientInfo) -> Unit)? = null
    private var onServerStarted: ((Int) -> Unit)? = null
    private var onServerStopped: (() -> Unit)? = null
    private var onAudioDataReceived: ((ByteArray, String) -> Unit)? = null
    private var onConnectionError: ((String) -> Unit)? = null
    
    // 设置回调监听器
    fun setOnClientConnectedListener(listener: (ClientInfo) -> Unit) {
        onClientConnected = listener
    }
    
    fun setOnClientDisconnectedListener(listener: (ClientInfo) -> Unit) {
        onClientDisconnected = listener
    }
    
    fun setOnServerStartedListener(listener: (Int) -> Unit) {
        onServerStarted = listener
    }
    
    fun setOnServerStoppedListener(listener: () -> Unit) {
        onServerStopped = listener
    }
    
    fun setOnAudioDataReceivedListener(listener: (ByteArray, String) -> Unit) {
        onAudioDataReceived = listener
    }
    
    fun setOnConnectionErrorListener(listener: (String) -> Unit) {
        onConnectionError = listener
    }
    
    // 检查网络连接
    fun isNetworkAvailable(): Boolean {
        val connectivityManager = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = connectivityManager.activeNetwork ?: return false
        val networkCapabilities = connectivityManager.getNetworkCapabilities(network) ?: return false
        
        return networkCapabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                (networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                 networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                 networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))
    }
    
    // 获取本地IP地址
    fun getLocalIpAddress(): String? {
        try {
            val interfaces = NetworkInterface.getNetworkInterfaces()
            while (interfaces.hasMoreElements()) {
                val networkInterface = interfaces.nextElement()
                if (!networkInterface.isLoopback && networkInterface.isUp) {
                    val addresses = networkInterface.inetAddresses
                    while (addresses.hasMoreElements()) {
                        val address = addresses.nextElement()
                        if (!address.isLoopbackAddress && address is Inet4Address) {
                            return address.hostAddress
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error getting local IP address", e)
        }
        return null
    }
    
    // 启动服务器
    suspend fun startServer(port: Int = DEFAULT_PORT) = withContext(Dispatchers.IO) {
        if (isServerRunning) {
            Log.w(TAG, "Server is already running")
            return@withContext
        }
        
        if (!isNetworkAvailable()) {
            onConnectionError?.invoke("Network is not available")
            return@withContext
        }
        
        try {
            serverSocket = ServerSocket(port)
            isServerRunning = true
            
            val localIp = getLocalIpAddress()
            Log.d(TAG, "Server started on $localIp:$port")
            onServerStarted?.invoke(port)
            
            // 监听客户端连接
            while (isServerRunning && serverSocket?.isClosed == false) {
                try {
                    val clientSocket = serverSocket?.accept()
                    clientSocket?.let {
                        handleNewClient(it)
                    }
                } catch (e: SocketException) {
                    if (isServerRunning) {
                        Log.e(TAG, "Server socket accept failed", e)
                        onConnectionError?.invoke("Server accept failed: ${e.message}")
                    }
                    break
                } catch (e: IOException) {
                    Log.e(TAG, "Error accepting client connection", e)
                }
            }
        } catch (e: IOException) {
            Log.e(TAG, "Failed to start server", e)
            onConnectionError?.invoke("Failed to start server: ${e.message}")
        } finally {
            isServerRunning = false
            onServerStopped?.invoke()
        }
    }
    
    // 连接到服务器
    suspend fun connectToServer(serverIp: String, port: Int = DEFAULT_PORT) = withContext(Dispatchers.IO) {
        if (isClientConnected) {
            Log.w(TAG, "Client is already connected")
            return@withContext
        }
        
        if (!isNetworkAvailable()) {
            onConnectionError?.invoke("Network is not available")
            return@withContext
        }
        
        try {
            clientSocket = Socket()
            clientSocket?.connect(InetSocketAddress(serverIp, port), CONNECTION_TIMEOUT)
            isClientConnected = true
            
            val clientInfo = ClientInfo(
                id = "client_${System.currentTimeMillis()}",
                name = "Client Device",
                socket = clientSocket!!
            )
            
            Log.d(TAG, "Connected to server $serverIp:$port")
            onClientConnected?.invoke(clientInfo)
            
            // 启动数据接收
            launch {
                handleDataReceiving(clientSocket!!, clientInfo.id)
            }
            
        } catch (e: IOException) {
            Log.e(TAG, "Failed to connect to server", e)
            onConnectionError?.invoke("Failed to connect to server: ${e.message}")
            isClientConnected = false
            clientSocket?.close()
            clientSocket = null
        }
    }
    
    // 处理新客户端连接
    private fun handleNewClient(socket: Socket) {
        val clientId = "client_${socket.remoteSocketAddress}_${System.currentTimeMillis()}"
        val clientInfo = ClientInfo(
            id = clientId,
            name = "Remote Device",
            socket = socket
        )
        
        connectedClients[clientId] = clientInfo
        onClientConnected?.invoke(clientInfo)
        
        Log.d(TAG, "New client connected: ${socket.remoteSocketAddress}")
        
        // 启动数据接收线程
        launch {
            handleDataReceiving(socket, clientId)
        }
    }
    
    // 处理数据接收
    private suspend fun handleDataReceiving(socket: Socket, clientId: String) = withContext(Dispatchers.IO) {
        val inputStream = socket.getInputStream()
        val buffer = ByteArray(BUFFER_SIZE)
        
        try {
            while (socket.isConnected && !socket.isClosed) {
                val bytesRead = inputStream.read(buffer)
                if (bytesRead > 0) {
                    val audioData = buffer.copyOf(bytesRead)
                    onAudioDataReceived?.invoke(audioData, clientId)
                } else if (bytesRead == -1) {
                    // 连接已关闭
                    break
                }
            }
        } catch (e: IOException) {
            Log.e(TAG, "Error reading data from client $clientId", e)
        } finally {
            handleClientDisconnection(clientId)
        }
    }
    
    // 发送音频数据
    fun sendAudioData(audioData: ByteArray) {
        launch {
            // 如果是服务器模式，发送给所有客户端
            if (isServerRunning) {
                val disconnectedClients = mutableListOf<String>()
                
                connectedClients.forEach { (clientId, clientInfo) ->
                    try {
                        if (clientInfo.socket.isConnected && !clientInfo.socket.isClosed) {
                            val outputStream = clientInfo.socket.getOutputStream()
                            outputStream.write(audioData)
                            outputStream.flush()
                        } else {
                            disconnectedClients.add(clientId)
                        }
                    } catch (e: IOException) {
                        Log.e(TAG, "Error sending data to client $clientId", e)
                        disconnectedClients.add(clientId)
                    }
                }
                
                // 清理断开的客户端
                disconnectedClients.forEach { clientId ->
                    handleClientDisconnection(clientId)
                }
            }
            // 如果是客户端模式，发送给服务器
            else if (isClientConnected && clientSocket != null) {
                try {
                    if (clientSocket?.isConnected == true && clientSocket?.isClosed == false) {
                        val outputStream = clientSocket?.getOutputStream()
                        outputStream?.write(audioData)
                        outputStream?.flush()
                    }
                } catch (e: IOException) {
                    Log.e(TAG, "Error sending data to server", e)
                    handleServerDisconnection()
                }
            }
        }
    }
    
    // 断开特定客户端
    fun disconnectClient(clientId: String) {
        connectedClients[clientId]?.let { clientInfo ->
            try {
                clientInfo.socket.close()
            } catch (e: IOException) {
                Log.e(TAG, "Error closing client socket", e)
            }
        }
        handleClientDisconnection(clientId)
    }
    
    // 断开服务器连接（客户端模式）
    fun disconnectFromServer() {
        if (isClientConnected) {
            try {
                clientSocket?.close()
            } catch (e: IOException) {
                Log.e(TAG, "Error closing client socket", e)
            }
            handleServerDisconnection()
        }
    }
    
    // 停止服务器
    fun stopServer() {
        if (isServerRunning) {
            isServerRunning = false
            
            // 关闭所有客户端连接
            connectedClients.keys.toList().forEach { clientId ->
                disconnectClient(clientId)
            }
            
            try {
                serverSocket?.close()
            } catch (e: IOException) {
                Log.e(TAG, "Error closing server socket", e)
            }
            
            serverSocket = null
            Log.d(TAG, "Server stopped")
        }
    }
    
    // 断开所有连接
    fun disconnectAll() {
        stopServer()
        disconnectFromServer()
    }
    
    // 处理客户端断开连接
    private fun handleClientDisconnection(clientId: String) {
        connectedClients.remove(clientId)?.let { clientInfo ->
            onClientDisconnected?.invoke(clientInfo)
            Log.d(TAG, "Client disconnected: $clientId")
        }
    }
    
    // 处理服务器断开连接
    private fun handleServerDisconnection() {
        isClientConnected = false
        clientSocket = null
        Log.d(TAG, "Disconnected from server")
    }
    
    // 获取连接的客户端列表
    fun getConnectedClients(): List<ClientInfo> {
        return connectedClients.values.toList()
    }
    
    // 检查服务器是否运行中
    fun isServerRunning(): Boolean = isServerRunning
    
    // 检查客户端是否已连接
    fun isClientConnected(): Boolean = isClientConnected
    
    // 清理资源
    fun cleanup() {
        disconnectAll()
        job.cancel()
        Log.d(TAG, "Network manager cleaned up")
    }
}