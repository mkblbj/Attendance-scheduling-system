# Attendance Mobile App

Capacitor v7 mobile application for Attendance Scheduling System.

**版本**: Capacitor 7.0+ (最新稳定版)

使用官方的 [@capacitor/barcode-scanner](https://capacitorjs.com/docs/apis/barcode-scanner) 插件进行条码扫描。

## Prerequisites

### Android
- Android Studio
- Android SDK (API 33+)
- Java JDK 11+

### iOS (macOS only)
- Xcode 14+
- CocoaPods (`sudo gem install cocoapods`)
- Apple Developer Account (for real device testing and deployment)

## Setup

First, build the web app:
```bash
cd ../../
npm run build --workspace=apps/web
```

Then sync with Capacitor:
```bash
cd apps/mobile
npm run sync
```

## Development

### Android
```bash
npm run open:android
```

Then run the app from Android Studio.

### iOS
```bash
npm run open:ios
```

Then run the app from Xcode.

## Build

### Android
Open in Android Studio and build the APK:
1. Build > Build Bundle(s) / APK(s) > Build APK(s)

### iOS
Open in Xcode and archive:
1. Product > Archive

