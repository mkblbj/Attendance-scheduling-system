# 9. 国际化 (i18n) 需求

## 概述

智能排班系统需要支持多语言以服务中日英三个市场的用户。本文档详细说明多语言支持的需求和实现规范。

## 支持的语言

| 语言代码 | 语言名称 | 优先级 | 说明 |
|:---------|:---------|:-------|:-----|
| `zh-CN` | 简体中文 | P0 | 默认语言，开发者母语 |
| `ja-JP` | 日本語 | P0 | 日本市场主要语言 |
| `en-US` | English | P0 | 国际通用语言 |

## 核心原则

### 1. 中文作为翻译键

**原则**：代码中所有需要翻译的文本使用中文作为键（key），而非使用语义化的英文键。

**理由**：
- 开发者母语为中文，代码可读性更高
- 减少翻译层级，`t('登录')` 比 `t('auth.login')` 更直观
- 中文本身就是有意义的文本，不需要"查字典"来理解代码含义
- 出现未翻译的文本时，中文比 `auth.login` 这样的键更友好

**示例**：

```typescript
// ✅ 正确：使用中文作为键
t('用户登录')
t('操作成功')
t('确认删除吗？')

// ❌ 错误：不要使用英文键
t('user.login')
t('operation.success')
t('confirm.delete')
```

### 2. 前后端都需要多语言

**前端**：
- 所有用户界面文本
- 表单验证消息
- 错误提示
- 按钮标签
- 导航菜单

**后端**：
- API 响应消息
- 错误信息
- 业务逻辑提示
- 系统通知

### 3. 语言检测与切换

**前端**：
- 自动检测浏览器/系统语言
- 记住用户的语言选择（localStorage）
- 提供语言切换组件

**后端**：
- 从 HTTP `Accept-Language` 头部读取语言偏好
- 在 API 响应中包含 `Content-Language` 头部

## 技术实现

### 前端架构

```
apps/web/src/i18n/
├── index.ts           # i18n 配置入口
└── locales/
    ├── zh-CN.json     # 中文翻译（键值对相同）
    ├── ja-JP.json     # 日文翻译
    └── en-US.json     # 英文翻译
```

**技术栈**：
- `i18next` - 核心国际化库
- `react-i18next` - React 集成
- `i18next-browser-languagedetector` - 自动语言检测

### 后端架构

```
apps/api/src/i18n/
├── __init__.py
├── translator.py      # 翻译器核心
└── locales/
    ├── zh-CN.json     # 中文翻译
    ├── ja-JP.json     # 日文翻译
    └── en-US.json     # 英文翻译
```

**技术实现**：
- 自定义翻译器（纯 Python 实现）
- 基于 JSON 的翻译文件
- FastAPI 中间件自动提取语言

## 使用规范

### 前端使用

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('欢迎使用智能排班系统')}</h1>
      <Button>{t('登录')}</Button>
    </div>
  );
}
```

### 后端使用

```python
from fastapi import Request
from utils.response import success_response, error_response

@router.post("/login")
async def login(request: Request):
    # 自动根据 Accept-Language 翻译
    return success_response(request, "登录成功", data={"token": "xxx"})
```

## 翻译管理

### 添加新翻译

1. 在 `zh-CN.json` 中添加中文键值对（键值相同）
2. 在其他语言文件中添加对应翻译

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

### 翻译文件结构

翻译文件按功能模块组织（扁平结构，不使用嵌套）：

```json
{
  "认证相关": "--- 以下为认证模块 ---",
  "用户登录": "用户登录",
  "用户注册": "用户注册",
  
  "人员管理": "--- 以下为人员管理模块 ---",
  "添加员工": "添加员工",
  "编辑员工": "编辑员工"
}
```

### 命名规范

1. **简洁明了**：`"登录"` 而不是 `"用户登录页面的登录按钮"`
2. **一致性**：同样概念使用同样的词
3. **上下文独立**：翻译键应该能独立理解

## 验收标准

### Story 1.1 验收

- [ ] 前端 i18n 配置完成
- [ ] 后端翻译模块完成
- [ ] 中日英三个语言的基础翻译文件创建
- [ ] 多语言使用指南文档完成

### Epic 1 完成时验收

- [ ] 所有用户界面支持语言切换
- [ ] 所有 API 响应根据 Accept-Language 返回对应语言
- [ ] 语言切换组件在桌面端和移动端正常工作

## 未来扩展

### 可能添加的语言

- 🇰🇷 韩语 (ko-KR)
- 🇫🇷 法语 (fr-FR)
- 🇩🇪 德语 (de-DE)
- 🇪🇸 西班牙语 (es-ES)

### 未来功能

- 翻译管理后台
- 自动提取未翻译的键
- 翻译进度统计
- 机器翻译辅助
- 翻译审核流程

## 质量保证

### 翻译质量要求

1. **准确性**：翻译必须准确表达原意
2. **专业性**：使用行业标准术语
3. **一致性**：同一术语在所有地方翻译一致
4. **自然性**：符合目标语言的表达习惯

### 测试要点

- [ ] 切换语言后所有界面文本正确显示
- [ ] 表单验证消息多语言正确
- [ ] API 错误消息根据语言正确返回
- [ ] 不同平台（桌面/移动）语言切换正常
- [ ] 刷新页面后语言设置保持
- [ ] 未翻译的键显示为中文（降级策略）

## 参考资源

- [i18next 官方文档](https://www.i18next.com/)
- [React i18next 文档](https://react.i18next.com/)
- [项目多语言使用指南](/docs/i18n-guide.md)

## 相关 Story

- Story 1.1: 初始化 Monorepo 项目结构（配置 i18n）
- Story 1.3: 搭建 React 前端基础与欢迎页面（集成 i18n）
- Story 1.2: 搭建 FastAPI 后端基础（实现翻译模块）
- Story 1.8: 实现前端认证流程与页面（多语言表单）

## 附录

### 常用翻译对照表

| 中文 | 日文 | 英文 |
|:-----|:-----|:-----|
| 登录 | ログイン | Login |
| 注册 | 登録 | Register |
| 用户 | ユーザー | User |
| 密码 | パスワード | Password |
| 确认 | 確認 | Confirm |
| 取消 | キャンセル | Cancel |
| 保存 | 保存 | Save |
| 删除 | 削除 | Delete |
| 编辑 | 編集 | Edit |
| 搜索 | 検索 | Search |
| 成功 | 成功 | Success |
| 失败 | 失敗 | Failed |
| 错误 | エラー | Error |
| 警告 | 警告 | Warning |
| 提示 | ヒント | Info |

*注：完整翻译对照表见各语言的 JSON 文件*

