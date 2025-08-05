package com.walkietalkie.app.service

import android.app.Service
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothServerSocket
import android.bluetooth.BluetoothSocket
import android.content.Intent
import android.os.Binder
import android.os.IBinder
import android.util.Log
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.UUID

class BluetoothService : Service() {
    
    private val TAG = "BluetoothService"
    private val SERVICE_UUID = UUID.fromString("0000110B-0000-1000-8000-00805F9B34FB")
    private val SERVICE_NAME = "WalkieTalkieService"
    
    private val binder = LocalBinder()
    private var bluetoothAdapter: BluetoothAdapter? = null
    private var serverSocket: BluetoothServerSocket? = null
    private var clientSocket: BluetoothSocket? = null
    private var inputStream: InputStream? = null
    private var outputStream: OutputStream? = null
    
    private var isServer = false
    private var isConnected = false
    
    inner class LocalBinder : Binder() {
        fun getService(): BluetoothService = this@BluetoothService
    }
    
    override fun onBind(intent: Intent): IBinder {
        return binder
    }
    
    override fun onCreate() {
        super.onCreate()
        bluetoothAdapter = BluetoothAdapter.getDefaultAdapter()
        startServer()
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "SEND_AUDIO" -> {
                val audioFilePath = intent.getStringExtra("audio_file")
                if (audioFilePath != null) {
                    sendAudioFile(audioFilePath)
                }
            }
            "CONNECT_TO_DEVICE" -> {
                val deviceAddress = intent.getStringExtra("device_address")
                if (deviceAddress != null) {
                    connectToDevice(deviceAddress)
                }
            }
        }
        return START_STICKY
    }
    
    private fun startServer() {
        try {
            serverSocket = bluetoothAdapter?.listenUsingRfcommWithServiceRecord(SERVICE_NAME, SERVICE_UUID)
            isServer = true
            
            Thread {
                while (true) {
                    try {
                        val socket = serverSocket?.accept()
                        if (socket != null) {
                            handleConnection(socket)
                            break
                        }
                    } catch (e: IOException) {
                        Log.e(TAG, "Server accept failed", e)
                        break
                    }
                }
            }.start()
            
            Log.d(TAG, "Bluetooth server started")
            
        } catch (e: IOException) {
            Log.e(TAG, "Failed to start server", e)
        }
    }
    
    private fun connectToDevice(address: String) {
        Thread {
            try {
                val device = bluetoothAdapter?.getRemoteDevice(address)
                val socket = device?.createRfcommSocketToServiceRecord(SERVICE_UUID)
                
                bluetoothAdapter?.cancelDiscovery()
                socket?.connect()
                
                if (socket != null) {
                    handleConnection(socket)
                }
                
            } catch (e: IOException) {
                Log.e(TAG, "Failed to connect to device", e)
            }
        }.start()
    }
    
    private fun handleConnection(socket: BluetoothSocket) {
        try {
            clientSocket = socket
            inputStream = socket.inputStream
            outputStream = socket.outputStream
            isConnected = true
            
            Log.d(TAG, "Bluetooth connection established")
            
            // 开始监听接收数据
            startListening()
            
        } catch (e: IOException) {
            Log.e(TAG, "Failed to handle connection", e)
        }
    }
    
    private fun startListening() {
        Thread {
            val buffer = ByteArray(1024)
            
            while (isConnected) {
                try {
                    val bytes = inputStream?.read(buffer)
                    if (bytes != null && bytes > 0) {
                        val audioData = buffer.copyOf(bytes)
                        handleReceivedAudio(audioData)
                    }
                } catch (e: IOException) {
                    Log.e(TAG, "Error reading from input stream", e)
                    break
                }
            }
        }.start()
    }
    
    private fun sendAudioFile(audioFilePath: String) {
        if (!isConnected) {
            Log.w(TAG, "Not connected to any device")
            return
        }
        
        Thread {
            try {
                val audioFile = File(audioFilePath)
                if (!audioFile.exists()) {
                    Log.e(TAG, "Audio file not found: $audioFilePath")
                    return@Thread
                }
                
                val audioData = audioFile.readBytes()
                outputStream?.write(audioData)
                outputStream?.flush()
                
                Log.d(TAG, "Audio sent successfully")
                
            } catch (e: IOException) {
                Log.e(TAG, "Failed to send audio", e)
            }
        }.start()
    }
    
    private fun handleReceivedAudio(audioData: ByteArray) {
        // 通知MainActivity播放接收到的音频
        val intent = Intent("AUDIO_RECEIVED")
        intent.putExtra("audio_data", audioData)
        sendBroadcast(intent)
        
        Log.d(TAG, "Audio received, size: ${audioData.size} bytes")
    }
    
    fun getConnectedDevices(): List<BluetoothDevice> {
        return bluetoothAdapter?.bondedDevices?.toList() ?: emptyList()
    }
    
    fun isConnected(): Boolean {
        return isConnected
    }
    
    override fun onDestroy() {
        super.onDestroy()
        
        try {
            inputStream?.close()
            outputStream?.close()
            clientSocket?.close()
            serverSocket?.close()
        } catch (e: IOException) {
            Log.e(TAG, "Error closing connections", e)
        }
        
        isConnected = false
    }
}