import React, { useState } from 'react';
import { Button, Space, Typography, Card } from 'antd';
import { CameraOutlined, StopOutlined } from '@ant-design/icons';
import { isMobile } from '@/utils/platform';
import './CameraTestPage.css';

const { Title, Paragraph, Text } = Typography;

export const CameraTestPage: React.FC = () => {
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [scanning, setScanning] = useState(false);

  const scanQRCode = async () => {
    if (!isMobile()) {
      setError('摄像头扫描功能仅在移动端可用');
      return;
    }

    try {
      setScanning(true);
      setError('');

      // Dynamic import of CapacitorBarcodeScanner (官方插件 v2.2.0)
      const { CapacitorBarcodeScanner } = await import('@capacitor/barcode-scanner');

      // 开始扫描 - 使用官方 API
      const scanResult = await CapacitorBarcodeScanner.scanBarcode({
        hint: 17, // ALL formats
        scanInstructions: '将二维码或条形码对准摄像头',
        scanButton: true,
        cameraDirection: 1, // BACK camera
      });

      if (scanResult.ScanResult) {
        setResult(scanResult.ScanResult);
        setError('');
      } else {
        setError('未扫描到内容');
      }
      setScanning(false);
    } catch (err) {
      setError(`扫描失败: ${err}`);
      setScanning(false);
    }
  };

  const stopScan = () => {
    // 官方插件的 scanBarcode 是一次性的,扫描后自动停止
    // 无需手动停止,只需重置状态
    setScanning(false);
  };

  return (
    <div className="camera-test-page">
      <Card style={{ maxWidth: 600, margin: '20px auto' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Title level={3}>摄像头测试 (PoC)</Title>

          <Paragraph>
            此页面用于测试 Capacitor 的摄像头插件是否能在 Android 和 iOS 平台正常工作。
          </Paragraph>

          {!isMobile() && (
            <Paragraph type="warning">
              注意: 摄像头功能仅在移动端 (Android/iOS) 可用。
            </Paragraph>
          )}

          <Space direction="vertical" style={{ width: '100%' }}>
            <Button
              type="primary"
              icon={<CameraOutlined />}
              onClick={scanQRCode}
              loading={scanning}
              block
              size="large"
              disabled={!isMobile()}
            >
              扫描二维码
            </Button>

            <Button
              icon={<StopOutlined />}
              onClick={stopScan}
              block
              size="large"
              disabled={!scanning}
            >
              停止扫描
            </Button>
          </Space>

          {result && (
            <Card type="inner" title="扫描结果" style={{ backgroundColor: '#f0f9ff' }}>
              <Text strong>{result}</Text>
            </Card>
          )}

          {error && (
            <Card type="inner" title="错误信息" style={{ backgroundColor: '#fff1f0' }}>
              <Text type="danger">{error}</Text>
            </Card>
          )}
        </Space>
      </Card>
    </div>
  );
};

