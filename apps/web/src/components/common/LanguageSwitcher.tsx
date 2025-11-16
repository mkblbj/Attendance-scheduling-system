import React from 'react';
import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const languageOptions: MenuProps['items'] = [
    {
      key: 'zh-CN',
      label: '简体中文',
      onClick: () => i18n.changeLanguage('zh-CN'),
    },
    {
      key: 'en-US',
      label: 'English',
      onClick: () => i18n.changeLanguage('en-US'),
    },
    {
      key: 'ja-JP',
      label: '日本語',
      onClick: () => i18n.changeLanguage('ja-JP'),
    },
  ];

  const getCurrentLanguageLabel = () => {
    switch (i18n.language) {
      case 'zh-CN':
        return '简体中文';
      case 'en-US':
        return 'English';
      case 'ja-JP':
        return '日本語';
      default:
        return '简体中文';
    }
  };

  return (
    <Dropdown menu={{ items: languageOptions, selectedKeys: [i18n.language] }} placement="bottomRight">
      <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <GlobalOutlined />
        <span>{getCurrentLanguageLabel()}</span>
      </span>
    </Dropdown>
  );
};
