import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// 导入中文翻译资源（按模块拆分）
import zhCN_common from './locales/zh-CN/common.json';
import zhCN_auth from './locales/zh-CN/auth.json';
import zhCN_user from './locales/zh-CN/user.json';
import zhCN_group from './locales/zh-CN/group.json';
import zhCN_shift from './locales/zh-CN/shift.json';
import zhCN_attendance from './locales/zh-CN/attendance.json';
import zhCN_schedule from './locales/zh-CN/schedule.json';
import zhCN_report from './locales/zh-CN/report.json';

// 导入日文翻译资源
import jaJP_common from './locales/ja-JP/common.json';
import jaJP_auth from './locales/ja-JP/auth.json';
import jaJP_user from './locales/ja-JP/user.json';
import jaJP_group from './locales/ja-JP/group.json';
import jaJP_shift from './locales/ja-JP/shift.json';
import jaJP_attendance from './locales/ja-JP/attendance.json';
import jaJP_schedule from './locales/ja-JP/schedule.json';
import jaJP_report from './locales/ja-JP/report.json';

// 导入英文翻译资源
import enUS_common from './locales/en-US/common.json';
import enUS_auth from './locales/en-US/auth.json';
import enUS_user from './locales/en-US/user.json';
import enUS_group from './locales/en-US/group.json';
import enUS_shift from './locales/en-US/shift.json';
import enUS_attendance from './locales/en-US/attendance.json';
import enUS_schedule from './locales/en-US/schedule.json';
import enUS_report from './locales/en-US/report.json';

// 支持的语言列表
export const SUPPORTED_LANGUAGES = {
  'zh-CN': '简体中文',
  'ja-JP': '日本語',
  'en-US': 'English',
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

// 配置 i18next
i18n
  .use(LanguageDetector) // 自动检测用户语言
  .use(initReactI18next) // 绑定 React
  .init({
    resources: {
      'zh-CN': {
        common: zhCN_common,
        auth: zhCN_auth,
        user: zhCN_user,
        group: zhCN_group,
        shift: zhCN_shift,
        attendance: zhCN_attendance,
        schedule: zhCN_schedule,
        report: zhCN_report,
      },
      'ja-JP': {
        common: jaJP_common,
        auth: jaJP_auth,
        user: jaJP_user,
        group: jaJP_group,
        shift: jaJP_shift,
        attendance: jaJP_attendance,
        schedule: jaJP_schedule,
        report: jaJP_report,
      },
      'en-US': {
        common: enUS_common,
        auth: enUS_auth,
        user: enUS_user,
        group: enUS_group,
        shift: enUS_shift,
        attendance: enUS_attendance,
        schedule: enUS_schedule,
        report: enUS_report,
      },
    },
    fallbackLng: 'zh-CN', // 默认语言为中文
    defaultNS: 'common', // 默认命名空间
    ns: ['common', 'auth', 'user', 'group', 'shift', 'attendance', 'schedule', 'report'],
    debug: import.meta.env.DEV, // 开发环境启用调试

    interpolation: {
      escapeValue: false, // React 已经做了 XSS 防护
    },

    detection: {
      // 语言检测顺序
      order: [
        'localStorage',
        'sessionStorage',
        'navigator',
        'htmlTag',
        'path',
        'subdomain',
      ],
      caches: ['localStorage', 'sessionStorage'],
      lookupLocalStorage: 'i18nextLng',
      lookupSessionStorage: 'i18nextLng',
    },

    // 使用中文作为键
    // 这样代码中可以直接写 t('用户登录') 而不是 t('user.login')
    keySeparator: false,
    nsSeparator: ':', // 使用冒号分隔命名空间，如 t('auth:用户登录')
  });

export default i18n;
