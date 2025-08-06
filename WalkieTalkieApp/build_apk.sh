#!/bin/bash

echo "=================================="
echo "手机对讲机应用 APK 构建脚本"
echo "=================================="

# 检查Java环境
echo "检查Java环境..."
if ! command -v java &> /dev/null; then
    echo "❌ 错误: 未找到Java。请安装Java 8或更高版本。"
    exit 1
fi

java_version=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}')
echo "✅ Java版本: $java_version"

# 检查Android SDK
echo "检查Android SDK..."
if [ -z "$ANDROID_HOME" ] && [ -z "$ANDROID_SDK_ROOT" ]; then
    echo "❌ 错误: 未设置ANDROID_HOME或ANDROID_SDK_ROOT环境变量"
    echo "请安装Android SDK并设置环境变量，或使用Android Studio"
    exit 1
fi

sdk_path=${ANDROID_HOME:-$ANDROID_SDK_ROOT}
echo "✅ Android SDK路径: $sdk_path"

# 检查必要的Android SDK组件
echo "检查Android SDK组件..."
required_components=(
    "platforms/android-34"
    "build-tools"
    "platform-tools"
)

for component in "${required_components[@]}"; do
    if [ ! -d "$sdk_path/$component" ]; then
        echo "⚠️  警告: 缺少SDK组件 $component"
        echo "请通过Android Studio SDK Manager或sdkmanager安装"
    else
        echo "✅ 找到组件: $component"
    fi
done

# 设置权限
echo "设置执行权限..."
chmod +x gradlew

# 清理之前的构建
echo "清理之前的构建..."
./gradlew clean

# 构建Debug APK
echo "开始构建Debug APK..."
./gradlew assembleDebug

if [ $? -eq 0 ]; then
    echo "=================================="
    echo "✅ APK构建成功！"
    echo "=================================="
    
    # 查找生成的APK文件
    apk_path="app/build/outputs/apk/debug/app-debug.apk"
    if [ -f "$apk_path" ]; then
        apk_size=$(du -h "$apk_path" | cut -f1)
        echo "📱 APK文件位置: $apk_path"
        echo "📏 APK文件大小: $apk_size"
        echo ""
        echo "您可以将此APK文件安装到Android设备上："
        echo "adb install $apk_path"
        echo ""
        echo "或者直接将APK文件传输到手机上进行安装"
    else
        echo "⚠️  APK文件未找到，请检查构建日志"
    fi
else
    echo "=================================="
    echo "❌ APK构建失败"
    echo "=================================="
    echo "请检查上面的错误信息并解决问题后重试"
    exit 1
fi

# 构建Release APK（可选）
echo ""
read -p "是否构建Release APK？(y/N): " build_release
if [[ $build_release =~ ^[Yy]$ ]]; then
    echo "构建Release APK..."
    ./gradlew assembleRelease
    
    if [ $? -eq 0 ]; then
        release_apk="app/build/outputs/apk/release/app-release-unsigned.apk"
        if [ -f "$release_apk" ]; then
            release_size=$(du -h "$release_apk" | cut -f1)
            echo "📱 Release APK: $release_apk"
            echo "📏 文件大小: $release_size"
            echo "⚠️  注意: Release APK需要签名才能安装"
        fi
    fi
fi

echo ""
echo "构建完成！"