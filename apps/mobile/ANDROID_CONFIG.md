# Android 配置说明

使用官方 `@capacitor/barcode-scanner` 插件需要配置 Android 最低 SDK 版本。

## 1. 更新 minSdkVersion

在 `android/variables.gradle` 中设置最低 SDK 版本为 26:

```gradle
ext {
    minSdkVersion = 26
}
```

## 2. 添加相机权限

在 `android/app/src/main/AndroidManifest.xml` 中添加相机权限:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

## 3. 扫描库选择

Android 支持两种扫描库:
- **ZXING**: 支持所有格式
- **MLKIT**: 支持所有格式,除了 `MAXICODE`, `RSS_14`, `RSS_EXPANDED` 和 `UPC_EAN_EXTENSION`

默认使用 MLKIT。

## 参考文档

- [官方文档](https://capacitorjs.com/docs/apis/barcode-scanner)

