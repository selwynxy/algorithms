package com.walkietalkie.app.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.walkietalkie.app.connection.ConnectionType
import com.walkietalkie.app.connection.Device
import com.walkietalkie.app.databinding.ItemDeviceBinding

class DeviceAdapter(
    private val onDeviceClick: (Device) -> Unit
) : RecyclerView.Adapter<DeviceAdapter.DeviceViewHolder>() {
    
    private var devices = listOf<Device>()
    
    fun updateDevices(newDevices: List<Device>) {
        devices = newDevices
        notifyDataSetChanged()
    }
    
    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): DeviceViewHolder {
        val binding = ItemDeviceBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return DeviceViewHolder(binding)
    }
    
    override fun onBindViewHolder(holder: DeviceViewHolder, position: Int) {
        holder.bind(devices[position])
    }
    
    override fun getItemCount(): Int = devices.size
    
    inner class DeviceViewHolder(
        private val binding: ItemDeviceBinding
    ) : RecyclerView.ViewHolder(binding.root) {
        
        fun bind(device: Device) {
            binding.textViewDeviceName.text = device.name
            binding.textViewDeviceId.text = device.id
            
            val typeText = when (device.type) {
                ConnectionType.BLUETOOTH -> "蓝牙设备"
                ConnectionType.NETWORK -> "网络设备"
                ConnectionType.NONE -> "未知设备"
            }
            binding.textViewDeviceType.text = typeText
            
            val statusText = if (device.isConnected) "已连接" else "未连接"
            binding.textViewDeviceStatus.text = statusText
            
            // 设置连接状态的颜色
            val statusColor = if (device.isConnected) {
                android.R.color.holo_green_dark
            } else {
                android.R.color.darker_gray
            }
            binding.textViewDeviceStatus.setTextColor(
                binding.root.context.getColor(statusColor)
            )
            
            // 设置点击事件
            binding.root.setOnClickListener {
                if (!device.isConnected) {
                    onDeviceClick(device)
                }
            }
            
            // 如果已连接，禁用点击
            binding.root.isEnabled = !device.isConnected
            binding.root.alpha = if (device.isConnected) 0.6f else 1.0f
        }
    }
}