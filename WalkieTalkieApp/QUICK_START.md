# 🚀 快速开始指南

## 📱 立即构建APK

### 最简单的方法 - 使用Android Studio

1. **下载并安装 Android Studio**
   - 官网: https://developer.android.com/studio
   - 安装时选择包含Android SDK

2. **打开项目**
   - 启动Android Studio
   - 选择 "Open an existing project"
   - 选择 `WalkieTalkieApp` 文件夹

3. **构建APK**
   - 等待项目同步完成（可能需要几分钟）
   - 菜单: `Build` > `Build Bundle(s) / APK(s)` > `Build APK(s)`
   - 构建完成后点击通知中的 "locate" 链接

4. **安装APK**
   - APK文件位置: `app/build/outputs/apk/debug/app-debug.apk`
   - 将APK传输到手机并安装

### 命令行方法

**Windows用户:**
```cmd
# 双击运行
build_apk.bat
```

**Linux/Mac用户:**
```bash
# 运行构建脚本
./build_apk.sh
```

**手动命令:**
```bash
# 清理并构建
./gradlew clean
./gradlew assembleDebug
```

## 📋 环境要求

### ✅ 必需软件
- **Java 8+** (推荐Java 11)
- **Android Studio** 或 **Android SDK**

### ⚙️ 快速检查
```bash
java -version          # 检查Java
echo $ANDROID_HOME     # 检查Android SDK (Linux/Mac)
echo %ANDROID_HOME%    # 检查Android SDK (Windows)
```

## 📱 安装到手机

### 方法1: USB连接
```bash
# 启用开发者选项和USB调试
adb install app/build/outputs/apk/debug/app-debug.apk
```

### 方法2: 直接安装
1. 将APK文件传输到手机
2. 设置 > 安全 > 允许未知来源
3. 点击APK文件安装

## 🎯 使用对讲机

### 蓝牙连接
1. 两台手机都安装应用
2. 启用蓝牙
3. 其中一台点击"扫描蓝牙设备"
4. 选择另一台设备连接
5. 按住"按住通话"按钮开始对话

### 网络连接
1. 确保手机在同一WiFi网络
2. 一台手机点击"创建网络房间"
3. 另一台手机输入第一台的IP地址
4. 点击"加入房间"
5. 连接成功后开始对话

## 🛠️ 常见问题

**构建失败？**
- 检查Java和Android SDK安装
- 确保网络连接正常
- 查看详细错误信息

**无法连接蓝牙？**
- 检查蓝牙权限
- 确保两台设备蓝牙都已启用
- 尝试重新扫描设备

**网络连接失败？**
- 确保在同一网络
- 检查防火墙设置
- 确认IP地址正确

## 📞 需要帮助？

1. 查看 `README.md` 详细说明
2. 查看 `BUILD_INSTRUCTIONS.md` 构建指南
3. 检查项目Issues页面

---

**🎉 恭喜！您的手机对讲机应用已经可以使用了！**