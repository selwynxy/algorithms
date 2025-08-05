package com.walkietalkie.app.service

import android.app.Service
import android.content.Intent
import android.os.Binder
import android.os.IBinder
import android.util.Log
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import java.io.IOException
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.MulticastSocket
import java.util.concurrent.Executors

class NetworkService : Service() {
    
    private val TAG = "NetworkService"
    private val MULTICAST_ADDRESS = "239.255.255.250"
    private val MULTICAST_PORT = 8888
    private val HTTP_PORT = 8080
    
    private val binder = LocalBinder()
    private var multicastSocket: MulticastSocket? = null
    private var datagramSocket: DatagramSocket? = null
    private var httpServer: HttpServer? = null
    private var isConnected = false
    
    private val client = OkHttpClient()
    private val executor = Executors.newCachedThreadPool()
    
    inner class LocalBinder : Binder() {
        fun getService(): NetworkService = this@NetworkService
    }
    
    override fun onBind(intent: Intent): IBinder {
        return binder
    }
    
    override fun onCreate() {
        super.onCreate()
        startNetworkServices()
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "SEND_AUDIO" -> {
                val audioFilePath = intent.getStringExtra("audio_file")
                if (audioFilePath != null) {
                    sendAudioFile(audioFilePath)
                }
            }
            "BROADCAST_MESSAGE" -> {
                val message = intent.getStringExtra("message")
                if (message != null) {
                    broadcastMessage(message)
                }
            }
        }
        return START_STICKY
    }
    
    private fun startNetworkServices() {
        startMulticastListener()
        startHttpServer()
        startDiscovery()
    }
    
    private fun startMulticastListener() {
        Thread {
            try {
                multicastSocket = MulticastSocket(MULTICAST_PORT)
                val group = InetAddress.getByName(MULTICAST_ADDRESS)
                multicastSocket?.joinGroup(group)
                
                val buffer = ByteArray(4096)
                
                while (true) {
                    try {
                        val packet = DatagramPacket(buffer, buffer.size)
                        multicastSocket?.receive(packet)
                        
                        val data = packet.data.copyOf(packet.length)
                        handleReceivedData(data, packet.address)
                        
                    } catch (e: IOException) {
                        Log.e(TAG, "Error receiving multicast data", e)
                        break
                    }
                }
                
            } catch (e: IOException) {
                Log.e(TAG, "Failed to start multicast listener", e)
            }
        }.start()
    }
    
    private fun startHttpServer() {
        httpServer = HttpServer(HTTP_PORT)
        httpServer?.start()
        Log.d(TAG, "HTTP server started on port $HTTP_PORT")
    }
    
    private fun startDiscovery() {
        Thread {
            try {
                val message = "WALKIE_TALKIE_DISCOVERY"
                val data = message.toByteArray()
                val packet = DatagramPacket(data, data.size, 
                    InetAddress.getByName(MULTICAST_ADDRESS), MULTICAST_PORT)
                
                datagramSocket = DatagramSocket()
                datagramSocket?.send(packet)
                
                Log.d(TAG, "Discovery message sent")
                
            } catch (e: IOException) {
                Log.e(TAG, "Failed to send discovery message", e)
            }
        }.start()
    }
    
    private fun sendAudioFile(audioFilePath: String) {
        executor.execute {
            try {
                val audioFile = File(audioFilePath)
                if (!audioFile.exists()) {
                    Log.e(TAG, "Audio file not found: $audioFilePath")
                    return@execute
                }
                
                // 通过HTTP发送音频文件
                sendAudioViaHttp(audioFile)
                
                // 通过UDP广播音频数据
                sendAudioViaUdp(audioFile)
                
                Log.d(TAG, "Audio sent successfully")
                
            } catch (e: Exception) {
                Log.e(TAG, "Failed to send audio", e)
            }
        }
    }
    
    private fun sendAudioViaHttp(audioFile: File) {
        try {
            val requestBody = audioFile.asRequestBody("audio/mpeg".toMediaType())
            val request = Request.Builder()
                .url("http://$MULTICAST_ADDRESS:$HTTP_PORT/audio")
                .post(requestBody)
                .build()
            
            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) {
                    Log.w(TAG, "HTTP audio send failed: ${response.code}")
                }
            }
            
        } catch (e: IOException) {
            Log.e(TAG, "HTTP audio send failed", e)
        }
    }
    
    private fun sendAudioViaUdp(audioFile: File) {
        try {
            val audioData = audioFile.readBytes()
            val packet = DatagramPacket(audioData, audioData.size,
                InetAddress.getByName(MULTICAST_ADDRESS), MULTICAST_PORT)
            
            datagramSocket?.send(packet)
            
        } catch (e: IOException) {
            Log.e(TAG, "UDP audio send failed", e)
        }
    }
    
    private fun broadcastMessage(message: String) {
        try {
            val data = message.toByteArray()
            val packet = DatagramPacket(data, data.size,
                InetAddress.getByName(MULTICAST_ADDRESS), MULTICAST_PORT)
            
            datagramSocket?.send(packet)
            
        } catch (e: IOException) {
            Log.e(TAG, "Failed to broadcast message", e)
        }
    }
    
    private fun handleReceivedData(data: ByteArray, sourceAddress: InetAddress) {
        // 检查是否是音频数据
        if (data.size > 1000) { // 假设大于1KB的是音频数据
            handleReceivedAudio(data)
        } else {
            val message = String(data)
            handleReceivedMessage(message, sourceAddress)
        }
    }
    
    private fun handleReceivedAudio(audioData: ByteArray) {
        // 通知MainActivity播放接收到的音频
        val intent = Intent("AUDIO_RECEIVED")
        intent.putExtra("audio_data", audioData)
        sendBroadcast(intent)
        
        Log.d(TAG, "Audio received via network, size: ${audioData.size} bytes")
    }
    
    private fun handleReceivedMessage(message: String, sourceAddress: InetAddress) {
        Log.d(TAG, "Message received from $sourceAddress: $message")
        
        if (message.startsWith("WALKIE_TALKIE_DISCOVERY")) {
            // 响应发现请求
            val response = "WALKIE_TALKIE_RESPONSE"
            broadcastMessage(response)
        }
    }
    
    fun isConnected(): Boolean {
        return isConnected
    }
    
    override fun onDestroy() {
        super.onDestroy()
        
        try {
            multicastSocket?.close()
            datagramSocket?.close()
            httpServer?.stop()
        } catch (e: IOException) {
            Log.e(TAG, "Error closing network connections", e)
        }
        
        isConnected = false
    }
    
    // 简单的HTTP服务器
    private inner class HttpServer(private val port: Int) {
        private var serverSocket: java.net.ServerSocket? = null
        private var isRunning = false
        
        fun start() {
            Thread {
                try {
                    serverSocket = java.net.ServerSocket(port)
                    isRunning = true
                    
                    while (isRunning) {
                        val clientSocket = serverSocket?.accept()
                        if (clientSocket != null) {
                            handleClient(clientSocket)
                        }
                    }
                    
                } catch (e: IOException) {
                    Log.e(TAG, "HTTP server error", e)
                }
            }.start()
        }
        
        private fun handleClient(clientSocket: java.net.Socket) {
            Thread {
                try {
                    val input = clientSocket.getInputStream()
                    val output = clientSocket.getOutputStream()
                    
                    // 简单的HTTP响应
                    val response = """
                        HTTP/1.1 200 OK
                        Content-Type: text/plain
                        Content-Length: 0
                        
                    """.trimIndent()
                    
                    output.write(response.toByteArray())
                    output.flush()
                    
                } catch (e: IOException) {
                    Log.e(TAG, "Error handling HTTP client", e)
                } finally {
                    clientSocket.close()
                }
            }.start()
        }
        
        fun stop() {
            isRunning = false
            serverSocket?.close()
        }
    }
}