# i18n 快速开始指南

## 🚀 立即使用

### 步骤 1: 安装依赖

```bash
cd /Users/mkblbj/Attendance-scheduling-system
npm install
```

### 步骤 2: 在应用入口引入

在 `src/main.tsx` 第一行添加：

```typescript
import './i18n';  // ← 添加这行

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 步骤 3: 在组件中使用

#### 简单示例

```tsx
import { useTranslation } from 'react-i18next';

function WelcomePage() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('common:欢迎使用智能排班系统')}</h1>
      <button>{t('auth:登录')}</button>
    </div>
  );
}
```

#### 指定命名空间

```tsx
import { useTranslation } from 'react-i18next';

function LoginPage() {
  // 指定 auth 作为默认命名空间
  const { t } = useTranslation('auth');
  
  return (
    <div>
      <h1>{t('用户登录')}</h1>         {/* 从 auth */}
      <input placeholder={t('用户名')} />  {/* 从 auth */}
      <button>{t('common:取消')}</button>  {/* 跨命名空间 */}
    </div>
  );
}
```

#### 语言切换

```tsx
import { Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n';

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  return (
    <Select
      value={i18n.language}
      onChange={(lang) => i18n.changeLanguage(lang)}
    >
      {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
        <Select.Option key={code} value={code}>
          {name}
        </Select.Option>
      ))}
    </Select>
  );
}
```

## 📋 命名空间速查表

| 命名空间 | 内容 | 使用示例 |
|:---------|:-----|:---------|
| `common` | 按钮、操作、状态 | `t('common:保存')` |
| `auth` | 登录、注册 | `t('auth:用户登录')` |
| `user` | 人员管理 | `t('user:添加员工')` |
| `group` | 分组管理 | `t('group:分组管理')` |
| `shift` | 班次设置 | `t('shift:班次名称')` |
| `attendance` | 考勤打卡 | `t('attendance:上班打卡')` |
| `schedule` | 排班管理 | `t('schedule:生成排班表')` |
| `report` | 报告统计 | `t('report:考勤报告')` |

## 🎯 常用翻译

### 通用操作（common）

```tsx
t('common:添加')
t('common:编辑')
t('common:删除')
t('common:保存')
t('common:取消')
t('common:确认')
t('common:搜索')
t('common:刷新')
t('common:加载中...')
t('common:操作成功')
```

### 认证相关（auth）

```tsx
t('auth:用户登录')
t('auth:用户注册')
t('auth:用户名')
t('auth:密码')
t('auth:邮箱')
t('auth:登录')
t('auth:注册')
t('auth:登出')
t('auth:忘记密码')
```

## ✅ 最佳实践

### 👍 推荐

```tsx
// 使用命名空间
const { t } = useTranslation();
<Button>{t('common:保存')}</Button>

// 或者指定默认命名空间
const { t } = useTranslation('auth');
<h1>{t('用户登录')}</h1>
<Button>{t('common:取消')}</Button>
```

### 👎 避免

```tsx
// ❌ 不要把所有翻译都放 common
t('common:用户登录')  // 应该用 auth:用户登录

// ❌ 不要使用英文键
t('user.login')  // 应该用 auth:用户登录
```

## 🔧 表单验证示例

```tsx
import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';

function LoginForm() {
  const { t } = useTranslation('auth');
  
  return (
    <Form>
      <Form.Item
        name="username"
        rules={[
          { required: true, message: t('请输入用户名') },
          { min: 3, message: t('用户名长度3-20位') }
        ]}
      >
        <Input placeholder={t('用户名')} />
      </Form.Item>
      
      <Form.Item
        name="password"
        rules={[
          { required: true, message: t('请输入密码') },
          { min: 6, message: t('密码长度至少6位') }
        ]}
      >
        <Input.Password placeholder={t('密码')} />
      </Form.Item>
      
      <Button type="primary" htmlType="submit">
        {t('登录')}
      </Button>
    </Form>
  );
}
```

## 🌐 当前语言

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { i18n } = useTranslation();
  
  // 获取当前语言
  console.log(i18n.language); // 'zh-CN', 'ja-JP', 或 'en-US'
  
  // 切换语言
  i18n.changeLanguage('ja-JP');
  
  return <div>Current language: {i18n.language}</div>;
}
```

## 📦 包含的语言

- 🇨🇳 **zh-CN** - 简体中文（默认）
- 🇯🇵 **ja-JP** - 日本語
- 🇺🇸 **en-US** - English

## 📚 完整文档

- [完整使用指南](/docs/i18n-guide.md)
- [翻译文件说明](./README.md)
- [实施总结](/docs/i18n-implementation-summary.md)

