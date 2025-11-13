# iOS 配置说明

使用官方 `@capacitor/barcode-scanner` 插件需要配置相机权限。

## 1. 添加相机权限说明

在 `ios/App/App/Info.plist` 中添加相机使用说明:

```xml
<key>NSCameraUsageDescription</key>
<string>需要访问相机以扫描二维码进行考勤打卡</string>
```

## 2. 支持的格式

iOS 支持所有格式,除了:
- `MAXICODE`
- `UPC_EAN_EXTENSION`

**注意**: Apple Vision 无法区分 `UPC_A` 和 `EAN_13`,指定其中一个将允许扫描两者。

## 参考文档

- [官方文档](https://capacitorjs.com/docs/apis/barcode-scanner)

