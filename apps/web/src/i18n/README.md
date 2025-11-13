# 多语言翻译文件说明

## 文件结构

翻译文件按功能模块拆分，每个语言一个目录：

```
locales/
├── zh-CN/                  # 中文（简体）
│   ├── common.json         # 通用文本
│   ├── auth.json           # 认证模块
│   ├── user.json           # 人员管理
│   ├── group.json          # 分组管理
│   ├── shift.json          # 班次设置
│   ├── attendance.json     # 考勤管理
│   ├── schedule.json       # 排班管理
│   └── report.json         # 报告中心
├── ja-JP/                  # 日文（相同结构）
└── en-US/                  # 英文（相同结构）
```

## 模块说明

### common.json - 通用文本
包含整个应用通用的文本，如：
- 基础操作：添加、编辑、删除、保存、取消等
- 状态提示：成功、失败、加载中等
- 通用字段：创建时间、更新时间、操作等
- 分页组件：上一页、下一页等

**使用方式**：
```tsx
t('common:保存')
t('common:操作成功')
```

### auth.json - 认证模块
包含登录、注册、认证相关的文本：
- 登录表单
- 注册表单
- 密码重置
- 表单验证消息

**使用方式**：
```tsx
const { t } = useTranslation('auth');
t('用户登录')
t('忘记密码')
```

### user.json - 人员管理
包含员工管理相关的文本：
- 员工列表
- 员工信息字段
- 员工操作

**使用方式**：
```tsx
t('user:添加员工')
t('user:员工列表')
```

### group.json - 分组管理
包含分组管理相关的文本：
- 分组操作
- 分组成员管理

**使用方式**：
```tsx
t('group:分组管理')
t('group:添加成员')
```

### shift.json - 班次设置
包含班次和排班偏好相关的文本：
- 班次设置
- 班次类型
- 排班偏好

**使用方式**：
```tsx
t('shift:班次名称')
t('shift:希望上班')
```

### attendance.json - 考勤管理
包含考勤打卡相关的文本：
- 打卡操作
- 考勤记录
- 考勤统计
- 二维码相关

**使用方式**：
```tsx
t('attendance:上班打卡')
t('attendance:考勤记录')
```

### schedule.json - 排班管理
包含排班日历相关的文本：
- 排班生成
- 班次调整
- 日历视图
- 节假日

**使用方式**：
```tsx
t('schedule:生成排班表')
t('schedule:交换班次')
```

### report.json - 报告中心
包含报告统计相关的文本：
- 报告类型
- 统计维度
- 图表显示

**使用方式**：
```tsx
t('report:考勤报告')
t('report:工时报告')
```

## 使用示例

### 方式1：带命名空间前缀

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <Button>{t('common:保存')}</Button>
      <h1>{t('auth:用户登录')}</h1>
      <span>{t('user:添加员工')}</span>
    </div>
  );
}
```

### 方式2：指定默认命名空间

```tsx
import { useTranslation } from 'react-i18next';

function UserManagementPage() {
  // 指定 user 作为默认命名空间
  const { t } = useTranslation('user');
  
  return (
    <div>
      <h1>{t('人员管理')}</h1> {/* 从 user 命名空间 */}
      <Button>{t('添加员工')}</Button> {/* 从 user 命名空间 */}
      <Button>{t('common:保存')}</Button> {/* 跨命名空间 */}
    </div>
  );
}
```

### 方式3：使用多个命名空间

```tsx
import { useTranslation } from 'react-i18next';

function ComplexComponent() {
  const { t } = useTranslation(['user', 'common', 'group']);
  
  return (
    <div>
      <span>{t('user:员工列表')}</span>
      <span>{t('common:添加')}</span>
      <span>{t('group:所属分组')}</span>
    </div>
  );
}
```

## 添加新翻译

### 步骤1：确定所属模块

问自己：这个文本属于哪个功能模块？
- 通用操作 → `common.json`
- 登录注册 → `auth.json`
- 员工相关 → `user.json`
- 其他类推...

### 步骤2：在中文文件中添加

在 `zh-CN/[module].json` 中添加键值对：

```json
{
  "新功能按钮": "新功能按钮"
}
```

### 步骤3：在其他语言添加翻译

在 `ja-JP/[module].json` 和 `en-US/[module].json` 中添加：

```json
// ja-JP
{
  "新功能按钮": "新機能ボタン"
}

// en-US
{
  "新功能按钮": "New Feature Button"
}
```

### 步骤4：在代码中使用

```tsx
t('moduleName:新功能按钮')
```

## 最佳实践

### ✅ 推荐

1. **按模块组织**
```tsx
// 员工相关的文本放在 user 命名空间
t('user:添加员工')
t('user:编辑员工')
```

2. **通用文本复用**
```tsx
// 通用操作使用 common
t('common:保存')  // 所有保存按钮都用这个
t('common:取消')  // 所有取消按钮都用这个
```

3. **指定默认命名空间**
```tsx
// 在功能页面中指定默认命名空间，代码更简洁
const { t } = useTranslation('schedule');
t('生成排班表')  // 不需要每次都写 schedule:
```

### ❌ 避免

1. **不要把所有翻译都放 common**
```tsx
// ❌ 错误
t('common:用户登录')  // 应该用 auth:用户登录
t('common:生成排班表')  // 应该用 schedule:生成排班表
```

2. **不要跨模块重复定义**
```json
// ❌ 错误：在多个文件中重复定义
// auth.json
{ "保存": "保存" }

// user.json
{ "保存": "保存" }

// ✅ 正确：统一用 common
// common.json
{ "保存": "保存" }
```

3. **不要使用过于具体的键**
```json
// ❌ 错误
{ "员工管理页面顶部的添加员工按钮": "添加" }

// ✅ 正确
{ "添加员工": "添加员工" }
```

## 翻译进度追踪

当前翻译完成度：

| 模块 | 中文 | 日文 | 英文 | 状态 |
|:-----|:----:|:----:|:----:|:-----|
| common | ✅ | ✅ | ✅ | 完成 |
| auth | ✅ | ✅ | ✅ | 完成 |
| user | ✅ | 🔄 | 🔄 | 进行中 |
| group | ✅ | 🔄 | 🔄 | 进行中 |
| shift | ✅ | 🔄 | 🔄 | 进行中 |
| attendance | ✅ | 🔄 | 🔄 | 进行中 |
| schedule | ✅ | 🔄 | 🔄 | 进行中 |
| report | ✅ | 🔄 | 🔄 | 进行中 |

图例：
- ✅ 完成
- 🔄 进行中（有基础翻译，待完善）
- ⏸️ 未开始

## 翻译检查清单

在提交翻译前，请检查：

- [ ] 中文键值对相同（`"登录": "登录"`）
- [ ] 其他语言有对应翻译
- [ ] 翻译准确且符合语言习惯
- [ ] 术语使用统一（参考术语表）
- [ ] 没有拼写错误
- [ ] 没有多余的空格或换行
- [ ] JSON 格式正确

## 相关文档

- [完整多语言使用指南](/docs/i18n-guide.md)
- [项目 PRD - 国际化需求](/docs/prd/9-i18n-requirement.md)

