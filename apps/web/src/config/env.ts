interface EnvConfig {
  apiBaseUrl: string;
  appEnv: string;
  appName: string;
}

export const env: EnvConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
  appName: import.meta.env.VITE_APP_NAME || '智能排班与考勤系统',
};

