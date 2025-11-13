import React from 'react';
import { Typography, Space, Button } from 'antd';
import { Link } from 'react-router-dom';
import { CameraOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { isMobile } from '@/utils/platform';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import './WelcomePage.css';

const { Title, Paragraph } = Typography;

export const WelcomePage: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <div className="welcome-page">
      {/* 语言切换器 - 右上角 */}
      <div style={{ position: 'absolute', top: 20, right: 20 }}>
        <LanguageSwitcher />
      </div>

      <Space direction="vertical" size="large" align="center">
        <Title level={1}>{t('欢迎使用智能排班系统')}</Title>
        <Paragraph style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.9)' }}>
          {t('系统正在初始化中')}...
        </Paragraph>
        {isMobile() && (
          <Link to="/camera-test">
            <Button type="primary" icon={<CameraOutlined />} size="large">
              {t('测试摄像头功能')}
            </Button>
          </Link>
        )}
      </Space>
    </div>
  );
};

