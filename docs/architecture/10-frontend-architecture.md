# 10. Frontend Architecture

## 10.1 Component Architecture

前端采用基于 React 的组件化架构,遵循 Atomic Design 原则和 Ant Design 设计规范。

### Component Organization

```
apps/web/src/
├── components/              # UI 组件
│   ├── common/             # 通用组件
│   │   ├── Button/
│   │   ├── Loading/
│   │   ├── ErrorBoundary/
│   │   └── ...
│   ├── layout/             # 布局组件
│   │   ├── AppLayout/      # 主布局(侧边栏+内容)
│   │   ├── Header/
│   │   ├── Sidebar/
│   │   └── Footer/
│   ├── auth/               # 认证相关
│   │   ├── LoginForm/
│   │   ├── RegisterForm/
│   │   └── ProtectedRoute/
│   ├── schedule/           # 排班相关
│   │   ├── ScheduleCalendar/
│   │   ├── ShiftCard/
│   │   ├── SwapShiftModal/
│   │   └── ...
│   ├── attendance/         # 考勤相关
│   │   ├── QRScanner/      # 移动端扫描
│   │   ├── ClockInButton/
│   │   ├── AttendanceTable/
│   │   └── ...
│   ├── preferences/        # 偏好相关
│   │   ├── PreferenceCalendar/
│   │   └── ...
│   └── reports/            # 报告相关
│       ├── HoursDiffReport/
│       └── ...
├── pages/                  # 页面组件
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── SchedulePage.tsx
│   ├── AttendancePage.tsx
│   └── ...
├── hooks/                  # 自定义 Hooks
│   ├── useAuth.ts
│   ├── useSchedule.ts
│   ├── useAttendance.ts
│   └── ...
├── services/               # API 服务层
│   ├── api.ts              # Axios 实例配置
│   ├── auth.service.ts
│   ├── schedule.service.ts
│   ├── attendance.service.ts
│   └── ...
├── stores/                 # Zustand 状态管理
│   ├── authStore.ts
│   ├── scheduleStore.ts
│   └── ...
├── utils/                  # 工具函数
│   ├── date.ts
│   ├── format.ts
│   └── ...
├── types/                  # 类型定义(从 packages/shared 导入)
├── styles/                 # 全局样式
│   └── globals.css
├── App.tsx                 # 根组件
└── main.tsx                # 入口文件
```

### Component Template

```typescript
// 示例: ScheduleCalendar 组件
import React, { useMemo } from 'react';
import { Calendar } from 'antd'; // 或 antd-mobile
import type { Dayjs } from 'dayjs';
import type { Schedule, Shift } from '@attendance/shared';
import { useScheduleStore } from '@/stores/scheduleStore';
import './ScheduleCalendar.css';

interface ScheduleCalendarProps {
  userId?: string;
  groupId?: string;
  onDateSelect?: (date: Dayjs) => void;
}

export const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({
  userId,
  groupId,
  onDateSelect
}) => {
  const { schedules, shifts, loading } = useScheduleStore();

  // 根据日期生成单元格内容
  const dateCellRender = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    const daySchedules = schedules.filter(s => s.date === dateStr);
    
    return (
      <div className="schedule-cell">
        {daySchedules.map(schedule => {
          const shift = shifts.find(s => s.id === schedule.shift_id);
          return (
            <div
              key={schedule.id}
              className="shift-badge"
              style={{ backgroundColor: shift?.color }}
            >
              {shift?.name}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Calendar
      cellRender={dateCellRender}
      onSelect={onDateSelect}
      loading={loading}
    />
  );
};
```

## 10.2 State Management Architecture

采用 Zustand 进行全局状态管理,轻量且类型安全。

### State Structure

```typescript
// stores/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@attendance/shared';
import { authService } from '@/services/auth.service';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  refreshToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (username, password) => {
        const response = await authService.login(username, password);
        set({
          user: response.user,
          token: response.access_token,
          isAuthenticated: true
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        });
      },

      setUser: (user) => {
        set({ user });
      },

      refreshToken: async () => {
        // 实现 token 刷新逻辑
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

// stores/scheduleStore.ts
import { create } from 'zustand';
import type { Schedule, Shift } from '@attendance/shared';
import { scheduleService } from '@/services/schedule.service';

interface ScheduleState {
  schedules: Schedule[];
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchSchedules: (startDate: string, endDate: string) => Promise<void>;
  fetchShifts: () => Promise<void>;
  generateSchedule: (params: any) => Promise<void>;
}

export const useScheduleStore = create<ScheduleState>((set) => ({
  schedules: [],
  shifts: [],
  loading: false,
  error: null,

  fetchSchedules: async (startDate, endDate) => {
    set({ loading: true, error: null });
    try {
      const data = await scheduleService.getSchedules(startDate, endDate);
      set({ schedules: data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchShifts: async () => {
    const data = await scheduleService.getShifts();
    set({ shifts: data });
  },

  generateSchedule: async (params) => {
    set({ loading: true });
    await scheduleService.generateSchedule(params);
    set({ loading: false });
  }
}));
```

### State Management Patterns

- **单向数据流:** 组件通过 actions 修改状态,状态变化触发组件重渲染
- **状态分割:** 按功能域划分 store (auth, schedule, attendance 等),避免单一巨大 store
- **持久化:** 使用 `persist` 中间件持久化认证信息到 localStorage (Tauri) 或 Capacitor Storage (移动端)
- **异步处理:** Store 内部处理异步逻辑,组件只需调用 action
- **错误处理:** Store 统一管理 loading 和 error 状态

## 10.3 Routing Architecture

使用 React Router v6 实现客户端路由。

### Route Organization

```typescript
// App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
// ... 更多页面导入

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 公开路由 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* 受保护路由 */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            
            {/* 管理员专用路由 */}
            <Route element={<ProtectedRoute requireAdmin />}>
              <Route path="/admin/users" element={<UserManagementPage />} />
              <Route path="/admin/groups" element={<GroupManagementPage />} />
              <Route path="/admin/shifts" element={<ShiftSettingsPage />} />
              <Route path="/admin/schedule" element={<ScheduleManagementPage />} />
              <Route path="/admin/attendance" element={<AttendanceManagementPage />} />
              <Route path="/admin/reports" element={<ReportsPage />} />
            </Route>
            
            {/* 员工路由 */}
            <Route path="/my-schedule" element={<MySchedulePage />} />
            <Route path="/my-preferences" element={<MyPreferencesPage />} />
            <Route path="/my-attendance" element={<MyAttendancePage />} />
            <Route path="/clock" element={<ClockInOutPage />} />
          </Route>
        </Route>
        
        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### Protected Route Pattern

```typescript
// components/auth/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@attendance/shared';

interface ProtectedRouteProps {
  requireAdmin?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requireAdmin = false }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user?.role !== UserRole.ADMIN) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
```

## 10.4 Frontend Services Layer

封装所有 API 调用,提供统一的错误处理和请求拦截。

### API Client Setup

```typescript
// services/api.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import { useAuthStore } from '@/stores/authStore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// 创建 Axios 实例
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加 JWT Token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器 - 统一错误处理
apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // 401 未授权 - 自动登出
      if (status === 401) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
      
      // 返回标准化错误
      return Promise.reject({
        code: data?.error?.code || 'UNKNOWN_ERROR',
        message: data?.error?.message || '请求失败',
        details: data?.error?.details
      });
    }
    
    // 网络错误
    return Promise.reject({
      code: 'NETWORK_ERROR',
      message: '网络连接失败,请检查网络'
    });
  }
);

interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

### Service Example

```typescript
// services/schedule.service.ts
import { apiClient } from './api';
import type {
  Schedule,
  Shift,
  ScheduleGenerateRequest,
  ScheduleWithDetails
} from '@attendance/shared';

export const scheduleService = {
  // 获取排班表
  async getSchedules(
    startDate: string,
    endDate: string,
    filters?: { user_ids?: string[]; group_ids?: string[] }
  ): Promise<ScheduleWithDetails[]> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      ...(filters?.user_ids && { user_ids: filters.user_ids.join(',') }),
      ...(filters?.group_ids && { group_ids: filters.group_ids.join(',') })
    });
    return apiClient.get(`/schedule?${params}`);
  },

  // 获取班次列表
  async getShifts(): Promise<Shift[]> {
    return apiClient.get('/shifts');
  },

  // 生成排班表
  async generateSchedule(request: ScheduleGenerateRequest): Promise<void> {
    return apiClient.post('/admin/schedule/generate', request);
  },

  // 交换班次
  async swapShifts(scheduleId1: string, scheduleId2: string): Promise<void> {
    return apiClient.post('/admin/schedule/swap', {
      schedule_id_1: scheduleId1,
      schedule_id_2: scheduleId2
    });
  },

  // 导出班表
  async exportSchedule(
    startDate: string,
    endDate: string,
    format: 'excel' | 'pdf' | 'ical',
    userId?: string
  ): Promise<Blob> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      format,
      ...(userId && { user_id: userId })
    });
    
    const response = await apiClient.get(`/schedule/export?${params}`, {
      responseType: 'blob'
    });
    return response;
  }
};

// services/attendance.service.ts
import { apiClient } from './api';
import type {
  AttendanceEvent,
  AttendanceRecord,
  ClockInRequest
} from '@attendance/shared';

export const attendanceService = {
  // 打卡
  async clockIn(request: ClockInRequest): Promise<void> {
    return apiClient.post('/attendance/clock', request);
  },

  // 获取考勤记录
  async getAttendanceRecords(
    startDate: string,
    endDate: string,
    userIds?: string[]
  ): Promise<AttendanceRecord[]> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      ...(userIds && { user_ids: userIds.join(',') })
    });
    return apiClient.get(`/attendance/records?${params}`);
  },

  // 手动添加考勤事件(管理员)
  async addManualEvent(event: Omit<AttendanceEvent, 'id' | 'created_at'>): Promise<void> {
    return apiClient.post('/admin/attendance/events', event);
  },

  // 修改考勤事件(管理员)
  async updateEvent(eventId: string, data: Partial<AttendanceEvent>): Promise<void> {
    return apiClient.put(`/admin/attendance/events/${eventId}`, data);
  },

  // 删除考勤事件(管理员)
  async deleteEvent(eventId: string): Promise<void> {
    return apiClient.delete(`/admin/attendance/events/${eventId}`);
  }
};
```

---
