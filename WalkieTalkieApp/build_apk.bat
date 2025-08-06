@echo off
chcp 65001 >nul
echo ==================================
echo 手机对讲机应用 APK 构建脚本 (Windows)
echo ==================================

:: 检查Java环境
echo 检查Java环境...
java -version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 未找到Java。请安装Java 8或更高版本。
    echo 下载地址: https://adoptium.net/
    pause
    exit /b 1
)

for /f "tokens=3" %%g in ('java -version 2^>^&1 ^| findstr /i "version"') do (
    set JAVA_VERSION=%%g
)
echo ✅ Java版本: %JAVA_VERSION%

:: 检查Android SDK
echo 检查Android SDK...
if "%ANDROID_HOME%"=="" if "%ANDROID_SDK_ROOT%"=="" (
    echo ❌ 错误: 未设置ANDROID_HOME或ANDROID_SDK_ROOT环境变量
    echo 请安装Android SDK并设置环境变量，或使用Android Studio
    echo.
    echo 设置方法:
    echo set ANDROID_HOME=C:\Users\%USERNAME%\AppData\Local\Android\Sdk
    pause
    exit /b 1
)

if not "%ANDROID_HOME%"=="" (
    set SDK_PATH=%ANDROID_HOME%
) else (
    set SDK_PATH=%ANDROID_SDK_ROOT%
)
echo ✅ Android SDK路径: %SDK_PATH%

:: 检查必要的Android SDK组件
echo 检查Android SDK组件...
if not exist "%SDK_PATH%\platforms\android-34" (
    echo ⚠️  警告: 缺少SDK组件 platforms/android-34
    echo 请通过Android Studio SDK Manager安装
)

if not exist "%SDK_PATH%\build-tools" (
    echo ⚠️  警告: 缺少SDK组件 build-tools
    echo 请通过Android Studio SDK Manager安装
)

if not exist "%SDK_PATH%\platform-tools" (
    echo ⚠️  警告: 缺少SDK组件 platform-tools
    echo 请通过Android Studio SDK Manager安装
)

:: 清理之前的构建
echo 清理之前的构建...
gradlew.bat clean

:: 构建Debug APK
echo 开始构建Debug APK...
gradlew.bat assembleDebug

if errorlevel 1 (
    echo ==================================
    echo ❌ APK构建失败
    echo ==================================
    echo 请检查上面的错误信息并解决问题后重试
    pause
    exit /b 1
)

echo ==================================
echo ✅ APK构建成功！
echo ==================================

:: 查找生成的APK文件
set APK_PATH=app\build\outputs\apk\debug\app-debug.apk
if exist "%APK_PATH%" (
    for %%A in ("%APK_PATH%") do set APK_SIZE=%%~zA
    echo 📱 APK文件位置: %APK_PATH%
    echo 📏 APK文件大小: %APK_SIZE% 字节
    echo.
    echo 您可以将此APK文件安装到Android设备上:
    echo adb install %APK_PATH%
    echo.
    echo 或者直接将APK文件传输到手机上进行安装
) else (
    echo ⚠️  APK文件未找到，请检查构建日志
)

:: 询问是否构建Release APK
echo.
set /p BUILD_RELEASE=是否构建Release APK？(y/N): 
if /i "%BUILD_RELEASE%"=="y" (
    echo 构建Release APK...
    gradlew.bat assembleRelease
    
    if not errorlevel 1 (
        set RELEASE_APK=app\build\outputs\apk\release\app-release-unsigned.apk
        if exist "!RELEASE_APK!" (
            for %%A in ("!RELEASE_APK!") do set RELEASE_SIZE=%%~zA
            echo 📱 Release APK: !RELEASE_APK!
            echo 📏 文件大小: !RELEASE_SIZE! 字节
            echo ⚠️  注意: Release APK需要签名才能安装
        )
    )
)

echo.
echo 构建完成！
echo 按任意键退出...
pause >nul