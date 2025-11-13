import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import jaJP from 'antd/locale/ja_JP';
import enUS from 'antd/locale/en_US';
import { useTranslation } from 'react-i18next';
import { WelcomePage } from './pages/WelcomePage';
import { CameraTestPage } from './pages/CameraTestPage';
import './styles/globals.css';

// 语言映射
const localeMap = {
  'zh-CN': zhCN,
  'ja-JP': jaJP,
  'en-US': enUS,
};

function App() {
  const { i18n } = useTranslation();
  const antdLocale = localeMap[i18n.language as keyof typeof localeMap] || zhCN;

  return (
    <ConfigProvider locale={antdLocale}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/camera-test" element={<CameraTestPage />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;

