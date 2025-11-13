import React from 'react';
import { Select } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/i18n';

interface LanguageSwitcherProps {
  style?: React.CSSProperties;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ style, className }) => {
  const { i18n } = useTranslation();

  const handleChange = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang);
  };

  return (
    <Select
      value={i18n.language as SupportedLanguage}
      onChange={handleChange}
      style={{ width: 150, ...style }}
      className={className}
      suffixIcon={<GlobalOutlined />}
    >
      {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
        <Select.Option key={code} value={code}>
          {name}
        </Select.Option>
      ))}
    </Select>
  );
};

