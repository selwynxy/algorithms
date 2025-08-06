# APK构建说明

本文档详细介绍如何将手机对讲机应用构建成APK文件。

## 🔧 环境准备

### 必需软件

1. **Java Development Kit (JDK)**
   - 版本: JDK 8 或更高版本 (推荐 JDK 11)
   - 下载地址: https://adoptium.net/

2. **Android Studio** (推荐方式)
   - 下载地址: https://developer.android.com/studio
   - 包含所需的Android SDK和构建工具

3. **Android SDK** (如果不使用Android Studio)
   - Android SDK Platform 34 (Android 14)
   - Android SDK Build-Tools 34.0.0 或更高版本
   - Android SDK Platform-Tools

### 环境变量设置

如果使用独立的Android SDK，需要设置环境变量：

**Windows:**
```cmd
set ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
set PATH=%PATH%;%ANDROID_HOME%\tools;%ANDROID_HOME%\platform-tools
```

**macOS/Linux:**
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

## 🚀 构建方法

### 方法一: 使用提供的构建脚本 (推荐)

1. 打开终端/命令提示符
2. 进入项目目录:
   ```bash
   cd WalkieTalkieApp
   ```
3. 运行构建脚本:
   ```bash
   ./build_apk.sh
   ```

### 方法二: 使用Android Studio

1. 启动Android Studio
2. 选择 "Open an existing Android Studio project"
3. 选择 `WalkieTalkieApp` 项目文件夹
4. 等待Gradle同步完成
5. 在菜单中选择 `Build` > `Build Bundle(s) / APK(s)` > `Build APK(s)`
6. 构建完成后，APK文件位于 `app/build/outputs/apk/debug/`

### 方法三: 使用命令行

1. 打开终端/命令提示符
2. 进入项目目录:
   ```bash
   cd WalkieTalkieApp
   ```
3. 设置执行权限 (Linux/macOS):
   ```bash
   chmod +x gradlew
   ```
4. 清理之前的构建:
   ```bash
   ./gradlew clean
   ```
5. 构建Debug APK:
   ```bash
   ./gradlew assembleDebug
   ```
6. 构建Release APK (可选):
   ```bash
   ./gradlew assembleRelease
   ```

## 📱 APK文件位置

构建完成后，APK文件将位于以下位置：

- **Debug APK**: `app/build/outputs/apk/debug/app-debug.apk`
- **Release APK**: `app/build/outputs/apk/release/app-release-unsigned.apk`

## 📦 安装APK

### 方法一: 使用ADB命令

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### 方法二: 手动安装

1. 将APK文件传输到Android设备
2. 在设备上启用"未知来源"安装
3. 点击APK文件进行安装

### 启用未知来源安装

**Android 8.0及以上:**
1. 设置 > 应用和通知 > 特殊应用权限 > 安装未知应用
2. 选择用于安装的应用（如文件管理器）
3. 启用"允许来自此来源"

**Android 8.0以下:**
1. 设置 > 安全 > 未知来源
2. 启用该选项

## 🔐 签名Release APK

Release APK需要签名才能安装。以下是签名步骤：

### 1. 生成密钥库

```bash
keytool -genkey -v -keystore my-release-key.keystore -alias alias_name -keyalg RSA -keysize 2048 -validity 10000
```

### 2. 签名APK

```bash
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore my-release-key.keystore app-release-unsigned.apk alias_name
```

### 3. 对齐APK

```bash
zipalign -v 4 app-release-unsigned.apk WalkieTalkieApp-release.apk
```

## 🛠️ 故障排除

### 常见问题和解决方案

#### 1. "SDK location not found"
- 确保已安装Android SDK
- 检查ANDROID_HOME环境变量设置
- 在项目根目录创建`local.properties`文件，添加:
  ```
  sdk.dir=/path/to/your/android/sdk
  ```

#### 2. "Build Tools版本不匹配"
- 在Android Studio SDK Manager中安装所需的Build Tools版本
- 或修改`app/build.gradle`中的compileSdk版本

#### 3. "Java版本不兼容"
- 确保使用JDK 8或更高版本
- 检查JAVA_HOME环境变量

#### 4. "Gradle同步失败"
- 检查网络连接
- 尝试使用VPN或更换Gradle镜像源
- 清理Gradle缓存: `./gradlew clean`

#### 5. "权限被拒绝" (Linux/macOS)
- 给gradlew添加执行权限: `chmod +x gradlew`

### 构建日志

如果构建失败，请查看详细的构建日志：

```bash
./gradlew assembleDebug --info
```

或者使用详细模式：

```bash
./gradlew assembleDebug --debug
```

## 📋 构建配置

### 修改应用信息

在`app/build.gradle`文件中可以修改以下配置：

```gradle
android {
    defaultConfig {
        applicationId "com.walkietalkie.app"  // 应用包名
        minSdk 21                            // 最低支持的Android版本
        targetSdk 34                         // 目标Android版本
        versionCode 1                        // 版本号
        versionName "1.0"                    // 版本名称
    }
}
```

### 自定义构建类型

可以添加自定义的构建类型：

```gradle
android {
    buildTypes {
        debug {
            debuggable true
            minifyEnabled false
        }
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        staging {
            debuggable true
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

## 🔍 验证APK

### 检查APK内容

```bash
aapt dump badging app-debug.apk
```

### 检查APK大小

```bash
ls -lh app/build/outputs/apk/debug/app-debug.apk
```

### 分析APK

在Android Studio中打开APK文件进行分析：
`Build` > `Analyze APK...`

## 📞 技术支持

如果在构建过程中遇到问题，请：

1. 检查本文档的故障排除部分
2. 查看项目的README.md文件
3. 提交Issue到项目仓库

---

**注意**: 首次构建可能需要较长时间，因为需要下载依赖项。后续构建会更快。