import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import jaJP from 'antd/locale/ja_JP';
import enUS from 'antd/locale/en_US';
import { useTranslation } from 'react-i18next';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { WelcomePage } from './pages/WelcomePage';
import { CameraTestPage } from './pages/CameraTestPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { GroupManagementPage } from './pages/GroupManagementPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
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
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes with AppLayout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/welcome" element={<WelcomePage />} />
              <Route path="/camera-test" element={<CameraTestPage />} />
              <Route path="/admin/users" element={<UserManagementPage />} />
              <Route path="/admin/groups" element={<GroupManagementPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;

