# 安卓端构建指南

## ✅ Capacitor Android 项目已创建

安卓平台已成功添加到项目中，包含以下 Capacitor 插件:

### 已集成的插件 (Capacitor v7)
1. ✅ `@capacitor/app@7.1.0` - 应用生命周期
2. ✅ `@capacitor/camera@7.0.2` - 摄像头
3. ✅ `@capacitor/geolocation@7.1.5` - 地理位置
4. ✅ `@capacitor/local-notifications@7.0.3` - 本地通知
5. ✅ `@capacitor/network@7.0.2` - 网络状态
6. ✅ `@capacitor/haptics@7.0.2` - 触觉反馈
7. ✅ `@capacitor/status-bar@7.0.3` - 状态栏
8. ✅ `@capacitor/barcode-scanner@2.2.0` - 条码扫描

## 📋 前置要求

### 1. 安装 Android Studio
下载并安装 Android Studio: https://developer.android.com/studio

### 2. 配置 Android SDK
安装后，通过 Android Studio 的 SDK Manager 安装：
- Android SDK Platform 33 (或更高)
- Android SDK Build-Tools
- Android Emulator (可选，用于测试)

### 3. 配置环境变量
在 `~/.zshrc` 或 `~/.bash_profile` 中添加：

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

保存后运行：
```bash
source ~/.zshrc  # 或 source ~/.bash_profile
```

### 4. 验证安装
```bash
# 检查 Android SDK
echo $ANDROID_HOME

# 检查 adb
adb --version

# 检查 Java (Android Studio 自带)
java -version
```

## 🚀 构建步骤

### 方式 1: 使用 Android Studio (推荐)

#### 1. 打开项目
```bash
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda

# 打开 Android Studio
npm run open:android
```

或手动打开:
```bash
open -a "Android Studio" apps/mobile/android
```

#### 2. 在 Android Studio 中
1. 等待 Gradle 同步完成
2. 连接 Android 设备或启动模拟器
3. 点击 ▶️ Run 按钮

#### 3. 生成 APK
在 Android Studio 中:
1. Build → Build Bundle(s) / APK(s) → Build APK(s)
2. APK 生成在: `apps/mobile/android/app/build/outputs/apk/`

### 方式 2: 命令行构建

#### Debug APK
```bash
cd /Users/mkblbj/Attendance-scheduling-system/apps/mobile/android
./gradlew assembleDebug
```

生成位置: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Release APK
```bash
cd /Users/mkblbj/Attendance-scheduling-system/apps/mobile/android
./gradlew assembleRelease
```

生成位置: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

## 📱 安装到设备

### 通过 USB 安装
```bash
# 确保设备已连接并开启 USB 调试
adb devices

# 安装 APK
adb install apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

### 通过 Android Studio
1. 连接设备
2. 点击 Run (▶️) 按钮
3. 应用会自动安装并启动

## 🔧 开发工作流

### 修改代码后同步
```bash
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda

# 1. 构建前端
npm run build --workspace=apps/web

# 2. 同步到 Capacitor
npm run sync:mobile

# 3. 在 Android Studio 中运行
npm run open:android
```

### 实时开发模式
可以配置 Capacitor 使用开发服务器：

1. 启动 Web 开发服务器:
```bash
npm run start:web
```

2. 修改 `apps/mobile/capacitor.config.ts`:
```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.attendance.scheduling',
  appName: 'Attendance Scheduling',
  webDir: '../web/dist',
  server: {
    url: 'http://YOUR_IP:5173',  // 替换为你的 IP
    cleartext: true
  }
};

export default config;
```

3. 重新同步并运行:
```bash
npm run sync:mobile
npm run open:android
```

**注意**: 发布前删除 `server` 配置！

## 📦 应用签名 (Release 版本)

### 1. 生成签名密钥
```bash
keytool -genkey -v -keystore attendance-release-key.keystore -alias attendance -keyalg RSA -keysize 2048 -validity 10000
```

### 2. 配置 Gradle
在 `android/app/build.gradle` 中添加:

```gradle
android {
    signingConfigs {
        release {
            storeFile file('/path/to/attendance-release-key.keystore')
            storePassword 'your-password'
            keyAlias 'attendance'
            keyPassword 'your-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            // ...
        }
    }
}
```

### 3. 构建签名 APK
```bash
cd apps/mobile/android
./gradlew assembleRelease
```

## 🎯 权限配置

已配置的权限在 `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.VIBRATE" />
```

详细配置参见: [apps/mobile/ANDROID_CONFIG.md](apps/mobile/ANDROID_CONFIG.md)

## 🧪 测试功能

应用启动后可以测试：

### 1. 多语言切换
- 点击右上角的语言切换器
- 切换中文/日文/英文

### 2. 摄像头扫描 (仅移动端)
- 点击"测试摄像头功能"按钮
- 扫描二维码或条形码
- 查看扫描结果

### 3. 其他功能
- 网络状态检测
- 地理位置获取
- 通知功能
- 触觉反馈

## 📊 构建产物

### Debug 版本
- 位置: `android/app/build/outputs/apk/debug/app-debug.apk`
- 大小: ~30-50 MB
- 用途: 开发测试
- 安装: 可直接安装到设备

### Release 版本 (未签名)
- 位置: `android/app/build/outputs/apk/release/app-release-unsigned.apk`
- 用途: 需要签名后才能安装

### Release 版本 (已签名)
- 位置: `android/app/build/outputs/apk/release/app-release.apk`
- 用途: 可以发布到应用商店或分发给用户

## 🔧 故障排查

### 错误: "SDK location not found"
**解决**: 配置 `ANDROID_HOME` 环境变量

### 错误: "Gradle sync failed"
**解决**: 
1. 在 Android Studio 中: File → Invalidate Caches / Restart
2. 删除 `android/.gradle` 文件夹
3. 重新同步

### 错误: "adb: command not found"
**解决**: 将 Android SDK platform-tools 添加到 PATH

### 摄像头/权限不工作
**解决**: 
1. 检查 `AndroidManifest.xml` 中的权限配置
2. 在设备设置中手动授予权限
3. 查看 [apps/mobile/ANDROID_CONFIG.md](apps/mobile/ANDROID_CONFIG.md)

## 📱 设备要求

### 最低要求
- Android 5.0 (API Level 21)
- 1 GB RAM
- 100 MB 存储空间

### 推荐配置
- Android 8.0+ (API Level 26+)
- 2 GB+ RAM
- 支持摄像头（用于扫码功能）
- 支持定位服务

## 🔜 下一步

1. **立即**: 安装 Android Studio
2. **配置**: 设置 Android SDK 和环境变量
3. **打开**: 运行 `npm run open:android`
4. **测试**: 在 Android Studio 中运行应用

## 📚 相关文档

- [Capacitor Android 官方文档](https://capacitorjs.com/docs/android)
- [Android 配置说明](apps/mobile/ANDROID_CONFIG.md)
- [插件使用指南](apps/mobile/README.md)

---

**状态**: ✅ 安卓平台已添加并同步
**下一步**: 安装 Android Studio 并打开项目

