# 多语言支持指南 (i18n Guide)

## 概述

本项目支持中日英三语，采用中文作为翻译键（开发者母语），其他语言进行翻译。

**支持的语言：**
- 🇨🇳 `zh-CN` - 简体中文（默认）
- 🇯🇵 `ja-JP` - 日本語
- 🇺🇸 `en-US` - English

## 前端使用

### 1. 初始化

在应用入口引入 i18n：

```typescript
// src/main.tsx
import './i18n'; // 必须在 React 渲染前导入

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 2. 在组件中使用（带命名空间）

翻译文件按功能模块拆分，使用命名空间组织：

```tsx
import { useTranslation } from 'react-i18next';

function LoginPage() {
  const { t } = useTranslation();
  
  // 方式1：使用命名空间（推荐）
  return (
    <div>
      <h1>{t('auth:用户登录')}</h1>
      <button>{t('auth:登录')}</button>
      <p>{t('common:欢迎使用智能排班系统')}</p>
    </div>
  );
}

// 方式2：指定默认命名空间
function LoginPage2() {
  const { t } = useTranslation('auth'); // 默认使用 auth 命名空间
  
  return (
    <div>
      <h1>{t('用户登录')}</h1> {/* 从 auth 命名空间 */}
      <button>{t('登录')}</button>
      <p>{t('common:欢迎使用智能排班系统')}</p> {/* 可以跨命名空间 */}
    </div>
  );
}
```

### 3. 语言切换

```tsx
import { useTranslation } from 'react-i18next';
import { Select } from 'antd';
import { SUPPORTED_LANGUAGES } from './i18n';

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  return (
    <Select
      value={i18n.language}
      onChange={(lang) => i18n.changeLanguage(lang)}
      options={Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => ({
        value: code,
        label: name,
      }))}
    />
  );
}
```

### 4. 带参数的翻译

如果需要动态内容（未来扩展）：

```typescript
// 翻译文件中：
// "欢迎 {{name}}": "欢迎 {{name}}"  (zh-CN)
// "欢迎 {{name}}": "Welcome {{name}}"  (en-US)

// 代码中：
t('欢迎 {{name}}', { name: '张三' })
```

### 5. 表单验证消息

```tsx
<Form.Item
  name="email"
  rules={[
    { required: true, message: t('请输入邮箱') },
    { type: 'email', message: t('邮箱格式不正确') },
  ]}
>
  <Input placeholder={t('邮箱')} />
</Form.Item>
```

## 后端使用

### 1. 在 FastAPI 中设置

```python
# src/main.py
from fastapi import FastAPI
from middleware.i18n_middleware import setup_i18n_middleware

app = FastAPI()

# 添加国际化中间件
setup_i18n_middleware(app)
```

### 2. 在路由中使用

```python
from fastapi import APIRouter, Request
from utils.response import success_response, error_response

router = APIRouter()

@router.post("/auth/login")
async def login(request: Request, username: str, password: str):
    # 验证用户
    user = authenticate(username, password)
    
    if not user:
        # 中间件会自动根据 Accept-Language 翻译
        return error_response(request, "用户名或密码错误", code=401)
    
    return success_response(request, "登录成功", data={"token": "xxx"})
```

### 3. 直接使用翻译器

```python
from i18n import translate

# 手动指定语言
message = translate("操作成功", language="ja-JP")
# 返回: "操作成功"（日文）

# 带参数（未来扩展）
message = translate("欢迎 {name}", language="en-US", name="John")
```

### 4. 客户端请求示例

前端自动发送语言头：

```typescript
// axios 配置
import axios from 'axios';
import i18n from './i18n';

const apiClient = axios.create({
  baseURL: '/api',
});

// 请求拦截器：自动添加语言头
apiClient.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = i18n.language;
  return config;
});
```

## 添加新翻译

### 前端

1. 在 `apps/web/src/i18n/locales/zh-CN.json` 添加中文键值对
2. 在 `ja-JP.json` 和 `en-US.json` 添加对应翻译

```json
// zh-CN.json
{
  "新功能": "新功能"
}

// ja-JP.json
{
  "新功能": "新機能"
}

// en-US.json
{
  "新功能": "New Feature"
}
```

### 后端

1. 在 `apps/api/src/i18n/locales/zh-CN.json` 添加中文键值对
2. 在其他语言文件中添加翻译

## 最佳实践

### ✅ 推荐

```typescript
// 使用命名空间 + 中文键
t('auth:用户登录')
t('common:操作成功')
t('common:确认删除吗？')

// 或者指定默认命名空间
const { t } = useTranslation('user');
t('添加员工')  // 从 user 命名空间
t('common:保存')  // 跨命名空间使用 common
```

### ❌ 不推荐

```typescript
// 不要使用英文键
t('user.login')  // ❌
t('operation.success')  // ❌

// 不要使用拼音
t('yonghuDenglu')  // ❌

// 不要把所有翻译都放在 common
// 应该按功能模块拆分
t('common:用户登录')  // ❌ 应该用 auth:用户登录
t('common:生成排班表')  // ❌ 应该用 schedule:生成排班表
```

### 命名规范

1. **简洁明了**：`"登录"` 而不是 `"用户登录页面的登录按钮"`
2. **一致性**：同样的概念使用同样的词，如统一使用 `"删除"` 而不是混用 `"删除"` 和 `"移除"`
3. **上下文独立**：翻译键应该能独立理解，不依赖代码上下文

## 测试

### 前端测试

```typescript
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';

test('显示登录按钮', () => {
  render(
    <I18nextProvider i18n={i18n}>
      <LoginPage />
    </I18nextProvider>
  );
  
  expect(screen.getByText('登录')).toBeInTheDocument();
});
```

### 后端测试

```python
import pytest
from i18n import translate

def test_translation():
    # 测试中文
    assert translate("操作成功", language="zh-CN") == "操作成功"
    
    # 测试日文
    assert translate("操作成功", language="ja-JP") == "操作成功"
    
    # 测试英文
    assert translate("操作成功", language="en-US") == "Operation Successful"
```

## 依赖安装

### 前端

```bash
cd apps/web
npm install i18next react-i18next i18next-browser-languagedetector
```

### 后端

无需额外安装依赖，使用纯 Python 标准库实现。

## 常见问题

### Q: 为什么使用中文作为键？

**A:** 
1. 开发者母语为中文，代码可读性更好
2. 减少翻译层级，`t('登录')` 比 `t('auth.login')` 更直观
3. 中文本身就是有意义的文本，不需要查字典

### Q: 如何处理长文本？

**A:** 对于长文本（如帮助文档），建议：
1. 使用简短的标识键
2. 或者单独创建文档文件，按语言组织

### Q: 如何处理复数和性别？

**A:** 日文和中文没有复数概念，英文如需复数可使用参数：
```json
{
  "已选择 {{count}} 项": "Selected {{count}} items"
}
```

### Q: 翻译文件太大怎么办？

**A:** 可以按功能模块拆分：
```typescript
// 使用命名空间
t('认证:用户登录')  // 从 auth.json
t('排班:生成排班表')  // 从 schedule.json
```

## 项目结构

```
apps/
├── web/
│   └── src/
│       └── i18n/
│           ├── index.ts          # 配置入口
│           └── locales/
│               ├── zh-CN/        # 中文（按模块拆分）
│               │   ├── common.json
│               │   ├── auth.json
│               │   ├── user.json
│               │   ├── group.json
│               │   ├── shift.json
│               │   ├── attendance.json
│               │   ├── schedule.json
│               │   └── report.json
│               ├── ja-JP/        # 日文（相同结构）
│               │   └── ...
│               └── en-US/        # 英文（相同结构）
│                   └── ...
└── api/
    └── src/
        └── i18n/
            ├── __init__.py
            ├── translator.py     # 翻译器
            └── locales/
                ├── zh-CN.json    # 中文
                ├── ja-JP.json    # 日文
                └── en-US.json    # 英文
```

## 后续计划

- [ ] 添加翻译管理工具
- [ ] 集成翻译检查到 CI/CD
- [ ] 支持更多语言（韩语、法语等）
- [ ] 自动提取未翻译的键

