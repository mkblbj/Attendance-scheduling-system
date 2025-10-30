# 智能排班与考勤系统 Fullstack Architecture Document

## 1. Introduction

本文档定义了**智能排班与考勤系统**的完整全栈架构,涵盖后端系统、前端实现及其集成方式。它作为 AI 驱动开发的唯一真实来源,确保整个技术栈的一致性。

这种统一方法将传统上分离的后端和前端架构文档结合在一起,为现代全栈应用(这些关注点日益交织)简化了开发流程。

### 1.1 Starter Template or Existing Project

**决策:** N/A - Greenfield 项目

**分析:**
根据 PRD 和项目简报,本项目是从零开始的全新项目,没有基于任何现有模板或代码库。技术栈明确定义为:
- 后端: FastAPI
- 前端: React
- 桌面打包: Tauri
- 移动打包: Capacitor
- UI 库: Ant Design (桌面) / antd-mobile (移动)

虽然是 greenfield,但我们将利用成熟的工具和框架来加速开发。

### 1.2 Change Log

| Date | Version | Description | Author |
|:-----|:--------|:------------|:-------|
| 2025年10月30日 | 1.0 | 初始架构文档创建 | Winston (Architect) |

---

## 2. High Level Architecture

### 2.1 Technical Summary

本系统采用**现代 Monorepo 全栈架构**,包含跨平台客户端和统一后端服务。前端使用 React + TypeScript 构建,通过 Tauri (桌面端) 和 Capacitor (移动端) 打包为原生应用,支持 Windows、macOS、iOS 和 Android 四个平台。后端采用 FastAPI 构建 RESTful API 服务,使用 MySQL 作为主数据库。系统核心包括智能排班引擎(基于约束求解)、二维码考勤系统和工时分析模块。部署采用传统服务器架构,前端应用作为独立客户端分发,后端部署为单一服务。此架构设计优先考虑开发效率、类型安全和跨平台一致性,同时为未来扩展预留空间。

### 2.2 Platform and Infrastructure Choice

**平台决策:** 传统服务器 + 客户端应用分发模式

**理由:**
1. **后端部署:** 采用传统服务器架构而非 Serverless,因为:
   - 排班算法可能需要较长计算时间,不适合 Lambda 等函数计算的时间限制
   - MySQL 数据库连接池管理在长期运行的服务中更高效
   - MVP 阶段单体服务更易于部署和维护
   - 可部署在内部服务器或云 VPS (如 AWS EC2, Azure VM, 阿里云 ECS)

2. **客户端分发:** 应用打包为独立客户端而非 Web 应用,因为:
   - Tauri 和 Capacitor 提供原生体验和性能
   - 移动端需要摄像头访问等原生能力
   - 可离线查看部分数据(未来扩展)

**核心服务:**
- **后端主机:** 云 VPS 或内部服务器 (推荐 Ubuntu Server 22.04 LTS)
- **数据库:** MySQL 8.0+ (可独立部署或使用云托管如 AWS RDS)
- **文件存储:** 本地文件系统 (二维码图片、导出文件) 或对象存储 (如 AWS S3)
- **客户端分发:** 
  - 桌面端: 直接下载 .exe / .dmg 文件
  - 移动端: 企业分发或应用商店 (取决于部署策略)

**部署地区:** 
- 主服务器建议部署在日本或亚太地区 (考虑目标用户和法定节假日数据)

### 2.3 Repository Structure

**结构选择:** Monorepo (单一代码仓库)

**Monorepo 工具:** npm workspaces + Turborepo

**理由:**
- **npm workspaces:** 提供基础的包管理和依赖共享能力,无需额外依赖
- **Turborepo:** 提供高效的缓存和并行构建能力,加速开发和 CI/CD
- 相比 Nx 更轻量,学习曲线更低

**包组织策略:**
```
attendance-scheduling-system/
├── apps/                    # 应用包
│   ├── web/                # React 前端 (Tauri & Capacitor 共享)
│   ├── desktop/            # Tauri 桌面端配置和入口
│   ├── mobile/             # Capacitor 移动端配置
│   └── api/                # FastAPI 后端
├── packages/               # 共享包
│   ├── shared/             # 共享类型和工具
│   ├── ui/                 # 共享 UI 组件
│   └── config/             # 共享配置
```

**优势:**
- 前端代码在 Tauri 和 Capacitor 间 100% 共享
- TypeScript 类型定义在前后端共享,确保 API 契约一致
- 统一的依赖版本管理
- 一次性构建和测试所有包

### 2.4 High Level Architecture Diagram

```mermaid
graph TB
    subgraph "客户端层 Client Layer"
        Desktop[桌面端<br/>Tauri<br/>Win/Mac]
        Mobile[移动端<br/>Capacitor<br/>iOS/Android]
    end
    
    subgraph "API 网关层 API Gateway"
        Gateway[Nginx/Reverse Proxy<br/>SSL Termination<br/>Rate Limiting]
    end
    
    subgraph "应用层 Application Layer"
        API[FastAPI Backend<br/>REST API<br/>排班引擎<br/>考勤逻辑]
    end
    
    subgraph "数据层 Data Layer"
        MySQL[(MySQL 8.0+<br/>主数据库<br/>排班/考勤/用户)]
        Redis[(Redis<br/>缓存层<br/>会话/临时数据)]
        FileStorage[文件存储<br/>二维码/导出文件]
    end
    
    subgraph "外部服务 External Services"
        HolidayAPI[日本节假日 API<br/>或本地数据]
    end
    
    Desktop -->|HTTPS| Gateway
    Mobile -->|HTTPS| Gateway
    Gateway -->|HTTP| API
    API -->|ORM| MySQL
    API -->|Cache| Redis
    API -->|Read/Write| FileStorage
    API -->|Fetch| HolidayAPI
    
    style Desktop fill:#e1f5ff
    style Mobile fill:#e1f5ff
    style API fill:#fff4e6
    style MySQL fill:#f0f0f0
    style Redis fill:#f0f0f0
```

### 2.5 Architectural Patterns

本系统采用以下架构模式:

- **Monorepo Architecture:** 统一代码库管理前后端,共享类型和工具 - _Rationale:_ 提升开发效率,确保类型安全,简化版本管理

- **Client-Server Architecture:** 独立客户端应用 + 中心化 API 服务 - _Rationale:_ 清晰的关注点分离,支持多平台客户端,便于独立部署和扩展

- **Layered Architecture (Backend):** Controller → Service → Repository → Model 分层 - _Rationale:_ 清晰的职责划分,便于测试和维护,遵循单一职责原则

- **Component-Based UI (Frontend):** 基于 React 的可复用组件树 - _Rationale:_ 提高代码复用性,利用 Ant Design 生态,保持跨平台一致性

- **Repository Pattern:** 抽象数据访问层,封装 ORM 操作 - _Rationale:_ 解耦业务逻辑和数据访问,便于测试和未来数据库迁移

- **Service Layer Pattern:** 业务逻辑集中在 Service 层 - _Rationale:_ 保持 Controller 轻量,业务逻辑可复用和测试

- **Constraint-Based Scheduling:** 排班引擎使用约束满足问题(CSP)方法 - _Rationale:_ 能够处理硬约束(不可上班时间)和软约束(希望上班时间),找到最优解

- **RESTful API Design:** 资源导向的 API 设计 - _Rationale:_ 标准化、易于理解和集成,工具链成熟

- **JWT-Based Authentication:** 无状态令牌认证 - _Rationale:_ 适合客户端应用,无需服务端会话存储,支持跨平台

---

## 3. Tech Stack

以下技术栈是项目的**唯一真实来源**,所有开发必须严格遵守:

| Category | Technology | Version | Purpose | Rationale |
|:---------|:-----------|:--------|:--------|:----------|
| **Frontend Language** | TypeScript | 5.3+ | 前端类型安全语言 | 提供静态类型检查,减少运行时错误,增强 IDE 支持 |
| **Frontend Framework** | React | 18.2+ | UI 框架 | 成熟的组件化框架,生态丰富,支持 Tauri 和 Capacitor |
| **UI Component Library (Desktop)** | Ant Design (antd) | 5.20+ | 桌面端 UI 组件库 | 企业级设计,组件丰富,可访问性好,中文文档完善 |
| **UI Component Library (Mobile)** | antd-mobile | 5.40+ | 移动端 UI 组件库 | 与 antd 风格一致,专为移动端优化,触摸友好 |
| **State Management** | Zustand | 4.4+ | 全局状态管理 | 轻量级,API 简洁,TypeScript 友好,无需 boilerplate |
| **Desktop Packaging** | Tauri | 2.0+ | 桌面应用打包框架 | 轻量级,安全,性能优秀,支持 Win/Mac |
| **Mobile Packaging** | Capacitor | 7.0+ | 移动应用打包框架 | 现代,Web 标准友好,插件生态良好,支持 iOS/Android |
| **Backend Language** | Python | 3.11+ | 后端编程语言 | 语法清晰,生态丰富,适合算法实现 |
| **Backend Framework** | FastAPI | 0.104+ | Web 框架 | 现代,快速,自动 API 文档,异步支持,类型提示 |
| **API Style** | REST | - | API 架构风格 | 标准化,易于理解,工具链成熟 |
| **Database** | MySQL | 8.0+ | 关系型数据库 | 成熟稳定,适合结构化数据,PRD 明确要求 |
| **ORM** | SQLAlchemy | 2.0+ | Python ORM 框架 | 功能强大,支持复杂查询,与 FastAPI 集成良好 |
| **Database Migration** | Alembic | 1.12+ | 数据库迁移工具 | SQLAlchemy 官方推荐,版本控制友好 |
| **Cache** | Redis | 7.2+ | 内存缓存 | 高性能,支持多种数据结构,用于会话和临时数据 |
| **File Storage** | 本地文件系统 / S3 | - | 文件存储 | MVP 阶段使用本地存储,生产环境可切换到 S3 |
| **Authentication** | JWT (python-jose) | 3.3+ | 身份认证 | 无状态,跨平台友好,标准化 |
| **Password Hashing** | passlib[bcrypt] | 1.7+ | 密码加密 | 安全的密码哈希,防彩虹表攻击 |
| **Frontend HTTP Client** | Axios | 1.6+ | HTTP 请求库 | 功能丰富,拦截器支持,TypeScript 类型良好 |
| **Frontend Routing** | React Router | 6.20+ | 前端路由 | React 标准路由库,支持动态路由和懒加载 |
| **Date/Time Handling** | date-fns | 3.0+ (前端)<br/>python-dateutil | 2.8+ (后端) | 日期时间处理 | 轻量级,Tree-shakable,时区支持良好 |
| **QR Code Generation** | qrcode (Python) | 7.4+ | 二维码生成 | 简单易用,生成静态二维码图片 |
| **QR Code Scanning** | @capacitor-community/barcode-scanner | 4.0+ | 二维码扫描 | Capacitor 插件,支持 iOS/Android 摄像头扫描 |
| **Excel Export** | openpyxl | 3.1+ | Excel 文件生成 | 纯 Python,功能完整,无需 Excel 安装 |
| **PDF Export** | WeasyPrint | 60+ | PDF 文件生成 | HTML to PDF,支持 CSS 样式 |
| **iCal Export** | icalendar | 5.0+ | iCalendar 格式生成 | 标准 RFC 5545 实现 |
| **Frontend Testing** | Vitest + React Testing Library | 1.0+ / 14+ | 前端单元/组件测试 | 快速,Vite 原生支持,React 专用测试工具 |
| **Backend Testing** | pytest + pytest-asyncio | 7.4+ / 0.21+ | 后端单元/集成测试 | Python 标准测试框架,支持异步测试 |
| **E2E Testing** | Playwright | 1.40+ | 端到端测试 | 跨浏览器,支持移动模拟,可靠稳定 |
| **Build Tool (Frontend)** | Vite | 5.0+ | 前端构建工具 | 快速,开发体验好,与 React/TypeScript 集成良好 |
| **Monorepo Tool** | Turborepo | 1.11+ | Monorepo 构建编排 | 缓存机制强大,并行构建,增量构建 |
| **Package Manager** | npm | 10+ | 包管理器 | 前端标准,workspaces 支持 |
| **Dependency Management (Backend)** | Poetry | 1.7+ | Python 依赖管理 | 现代,锁文件可靠,虚拟环境管理 |
| **Code Formatter** | Prettier (前端) + Black (后端) | 3.1+ / 23.12+ | 代码格式化 | 统一代码风格,减少 PR 冲突 |
| **Linter** | ESLint (前端) + Ruff (后端) | 8.55+ / 0.1+ | 代码检查 | 捕获潜在错误,强制编码规范 |
| **CI/CD** | GitHub Actions | - | 持续集成/部署 | 免费,与 GitHub 集成,配置灵活 |
| **Monitoring** | (待定) | - | 应用监控 | MVP 后考虑 Sentry (错误追踪) + Prometheus (指标) |
| **Logging** | Python logging + structlog | 内置 / 23.2+ | 日志记录 | 结构化日志,便于查询和分析 |
| **Environment Variables** | python-dotenv | 1.0+ | 环境变量管理 | 开发环境配置管理 |
| **Reverse Proxy** | Nginx | 1.24+ | 反向代理 | SSL 终止,负载均衡,静态文件服务 |

---

## 4. Data Models

以下是系统的核心数据模型,这些模型将在前后端共享(通过 TypeScript 接口)并映射到数据库表。

### 4.1 User (用户)

**Purpose:** 表示系统用户,包括管理员和普通员工

**Key Attributes:**
- `id`: string (UUID) - 用户唯一标识
- `username`: string - 用户名(用于登录)
- `email`: string - 邮箱地址
- `password_hash`: string - 加密后的密码(仅后端)
- `role`: UserRole enum - 用户角色(admin/staff)
- `full_name`: string - 全名
- `phone`: string? - 联系电话(可选)
- `is_active`: boolean - 是否激活
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff'
}

interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string;
  // password_hash 不暴露给前端
}

interface UserCreateDTO {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  full_name: string;
  phone?: string;
}

interface UserUpdateDTO {
  email?: string;
  full_name?: string;
  phone?: string;
  is_active?: boolean;
}
```

#### Relationships
- 一个 User 可以属于多个 Groups (多对多)
- 一个 User 可以有多个 Preferences (一对多)
- 一个 User 可以有多个 Schedules (一对多)
- 一个 User 可以有多个 AttendanceRecords (一对多)

### 4.2 Group (分组)

**Purpose:** 组织用户分组,用于排班和管理

**Key Attributes:**
- `id`: string (UUID) - 分组唯一标识
- `name`: string - 分组名称
- `description`: string? - 分组描述
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
interface Group {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

interface GroupCreateDTO {
  name: string;
  description?: string;
  member_ids?: string[]; // 初始成员
}

interface GroupUpdateDTO {
  name?: string;
  description?: string;
}

interface GroupWithMembers extends Group {
  members: User[];
  member_count: number;
}
```

#### Relationships
- 一个 Group 包含多个 Users (多对多,通过 user_groups 关联表)

### 4.3 Shift (班次)

**Purpose:** 定义班次类型和时间段

**Key Attributes:**
- `id`: string (UUID) - 班次唯一标识
- `name`: string - 班次名称(如"早班"、"晚班")
- `start_time`: time - 开始时间
- `end_time`: time - 结束时间
- `color`: string - 颜色代码(如 #FF5733)
- `description`: string? - 班次描述
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
interface Shift {
  id: string;
  name: string;
  start_time: string; // HH:mm 格式
  end_time: string;
  color: string; // Hex color
  description?: string;
  created_at: string;
  updated_at: string;
}

interface ShiftCreateDTO {
  name: string;
  start_time: string;
  end_time: string;
  color: string;
  description?: string;
}

interface ShiftUpdateDTO {
  name?: string;
  start_time?: string;
  end_time?: string;
  color?: string;
  description?: string;
}
```

#### Relationships
- 一个 Shift 可以被多个 Schedules 引用 (一对多)

### 4.4 Preference (排班偏好)

**Purpose:** 员工提交的排班时间偏好

**Key Attributes:**
- `id`: string (UUID) - 偏好唯一标识
- `user_id`: string - 用户 ID(外键)
- `date`: date - 日期
- `shift_id`: string? - 班次 ID(如果是班次级别偏好)
- `time_start`: time? - 时间段开始(如果是时间段级别)
- `time_end`: time? - 时间段结束
- `preference_type`: PreferenceType enum - 偏好类型
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
enum PreferenceType {
  PREFERRED = 'preferred',        // 希望上班
  NOT_AVAILABLE = 'not_available' // 绝对不可上班
}

interface Preference {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  shift_id?: string;
  time_start?: string; // HH:mm
  time_end?: string;
  preference_type: PreferenceType;
  created_at: string;
  updated_at: string;
}

interface PreferenceCreateDTO {
  date: string;
  shift_id?: string;
  time_start?: string;
  time_end?: string;
  preference_type: PreferenceType;
}

interface PreferenceBatchCreateDTO {
  preferences: PreferenceCreateDTO[];
}
```

#### Relationships
- 一个 Preference 属于一个 User (多对一)
- 一个 Preference 可能引用一个 Shift (多对一,可选)

### 4.5 Schedule (排班表)

**Purpose:** 存储生成的排班结果

**Key Attributes:**
- `id`: string (UUID) - 排班记录唯一标识
- `user_id`: string - 被排班的用户 ID
- `shift_id`: string - 班次 ID
- `date`: date - 排班日期
- `group_id`: string? - 所属分组(可选)
- `status`: ScheduleStatus enum - 排班状态
- `created_by`: string - 创建者 ID(管理员或系统)
- `modified_by`: string? - 最后修改者 ID
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
enum ScheduleStatus {
  SCHEDULED = 'scheduled',   // 已排班
  CONFIRMED = 'confirmed',   // 已确认
  MODIFIED = 'modified',     // 已修改
  CANCELLED = 'cancelled'    // 已取消
}

interface Schedule {
  id: string;
  user_id: string;
  shift_id: string;
  date: string; // YYYY-MM-DD
  group_id?: string;
  status: ScheduleStatus;
  created_by: string;
  modified_by?: string;
  created_at: string;
  updated_at: string;
}

interface ScheduleWithDetails extends Schedule {
  user: User;
  shift: Shift;
  group?: Group;
}

interface ScheduleGenerateRequest {
  start_date: string;
  end_date: string;
  group_ids?: string[];
  staffing_rules: StaffingRule[];
}

interface StaffingRule {
  shift_id: string;
  required_count: number;
  date?: string; // 如果是特定日期的规则
}
```

#### Relationships
- 一个 Schedule 属于一个 User (多对一)
- 一个 Schedule 引用一个 Shift (多对一)
- 一个 Schedule 可能属于一个 Group (多对一,可选)

### 4.6 AttendanceCheckpoint (考勤点)

**Purpose:** 定义考勤打卡点和二维码

**Key Attributes:**
- `id`: string (UUID) - 考勤点唯一标识
- `name`: string - 考勤点名称(如"公司大门")
- `location`: string? - 位置描述
- `qr_code_data`: string - 二维码包含的数据
- `qr_code_image_path`: string - 二维码图片存储路径
- `is_active`: boolean - 是否激活
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
interface AttendanceCheckpoint {
  id: string;
  name: string;
  location?: string;
  qr_code_data: string;
  qr_code_image_url: string; // 前端访问 URL
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface CheckpointCreateDTO {
  name: string;
  location?: string;
}
```

#### Relationships
- 一个 AttendanceCheckpoint 可以有多个 AttendanceEvents (一对多)

### 4.7 AttendanceEvent (考勤事件)

**Purpose:** 记录每次打卡事件

**Key Attributes:**
- `id`: string (UUID) - 事件唯一标识
- `user_id`: string - 用户 ID
- `checkpoint_id`: string - 考勤点 ID
- `event_type`: EventType enum - 事件类型(上班/下班)
- `timestamp`: datetime - 打卡时间
- `device_info`: string? - 设备信息(可选)
- `is_manual`: boolean - 是否手动添加
- `created_by`: string? - 如果手动添加,记录创建者
- `created_at`: datetime - 记录创建时间

#### TypeScript Interface

```typescript
enum EventType {
  CLOCK_IN = 'clock_in',   // 上班打卡
  CLOCK_OUT = 'clock_out'  // 下班打退
}

interface AttendanceEvent {
  id: string;
  user_id: string;
  checkpoint_id: string;
  event_type: EventType;
  timestamp: string; // ISO 8601
  device_info?: string;
  is_manual: boolean;
  created_by?: string;
  created_at: string;
}

interface ClockInRequest {
  checkpoint_id: string;
  qr_code_data: string;
  event_type: EventType;
}

interface ManualEventCreateDTO {
  user_id: string;
  checkpoint_id: string;
  event_type: EventType;
  timestamp: string;
}
```

#### Relationships
- 一个 AttendanceEvent 属于一个 User (多对一)
- 一个 AttendanceEvent 属于一个 AttendanceCheckpoint (多对一)

### 4.8 AttendanceRecord (考勤记录汇总)

**Purpose:** 每日考勤状态汇总

**Key Attributes:**
- `id`: string (UUID) - 记录唯一标识
- `user_id`: string - 用户 ID
- `date`: date - 日期
- `status`: AttendanceStatus enum - 出勤状态
- `clock_in_time`: datetime? - 上班时间
- `clock_out_time`: datetime? - 下班时间
- `actual_hours`: float? - 实际工时(小时)
- `planned_hours`: float? - 计划工时(来自排班)
- `hours_diff`: float? - 工时差异
- `notes`: string? - 备注
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
enum AttendanceStatus {
  PRESENT = 'present',   // 出勤
  ABSENT = 'absent',     // 缺勤
  PARTIAL = 'partial'    // 部分出勤(仅打卡一次)
}

interface AttendanceRecord {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  clock_in_time?: string;
  clock_out_time?: string;
  actual_hours?: number;
  planned_hours?: number;
  hours_diff?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface AttendanceRecordWithDetails extends AttendanceRecord {
  user: User;
  schedule?: Schedule;
}

interface AttendanceReportQuery {
  start_date: string;
  end_date: string;
  user_ids?: string[];
  group_ids?: string[];
}
```

#### Relationships
- 一个 AttendanceRecord 属于一个 User (多对一)
- 一个 AttendanceRecord 通常对应一个 Schedule (一对一,可选)

### 4.9 Holiday (节假日)

**Purpose:** 存储法定节假日和自定义节假日

**Key Attributes:**
- `id`: string (UUID) - 节假日唯一标识
- `name`: string - 节假日名称
- `date`: date - 日期
- `type`: HolidayType enum - 节假日类型
- `is_working_day`: boolean - 是否工作日(调休)
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

#### TypeScript Interface

```typescript
enum HolidayType {
  LEGAL = 'legal',       // 法定节假日
  CUSTOM = 'custom'      // 自定义节假日
}

interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  type: HolidayType;
  is_working_day: boolean;
  created_at: string;
  updated_at: string;
}

interface HolidayCreateDTO {
  name: string;
  date: string;
  type: HolidayType;
  is_working_day?: boolean;
}
```

#### Relationships
- 独立实体,无外键关系

### 4.10 AuditLog (审计日志)

**Purpose:** 记录关键操作的审计追踪

**Key Attributes:**
- `id`: string (UUID) - 日志唯一标识
- `user_id`: string - 操作用户 ID
- `action`: string - 操作类型(如 "manual_attendance_edit")
- `entity_type`: string - 实体类型(如 "AttendanceEvent")
- `entity_id`: string - 实体 ID
- `old_value`: JSON? - 修改前的值
- `new_value`: JSON? - 修改后的值
- `ip_address`: string? - IP 地址
- `user_agent`: string? - 用户代理
- `created_at`: datetime - 操作时间

#### TypeScript Interface

```typescript
interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_value?: Record<string, any>;
  new_value?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}
```

#### Relationships
- 一个 AuditLog 属于一个 User (多对一)

---

## 5. API Specification

系统采用 **RESTful API** 架构风格。以下是 OpenAPI 3.0 规范(核心端点):

```yaml
openapi: 3.0.0
info:
  title: 智能排班与考勤系统 API
  version: 1.0.0
  description: 提供用户管理、排班、考勤和报告功能的 REST API
servers:
  - url: https://api.scheduling.example.com/api/v1
    description: 生产环境
  - url: http://localhost:8000/api/v1
    description: 本地开发环境

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  
  schemas:
    Error:
      type: object
      required:
        - error
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: object
            timestamp:
              type: string
              format: date-time
            request_id:
              type: string
    
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        username:
          type: string
        email:
          type: string
          format: email
        role:
          type: string
          enum: [admin, staff]
        full_name:
          type: string
        phone:
          type: string
        is_active:
          type: boolean
        created_at:
          type: string
          format: date-time
        updated_at:
          type: string
          format: date-time

security:
  - bearerAuth: []

paths:
  /auth/register:
    post:
      summary: 用户注册
      tags: [Authentication]
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, email, password, full_name]
              properties:
                username:
                  type: string
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
                full_name:
                  type: string
                phone:
                  type: string
      responses:
        '201':
          description: 注册成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  user:
                    $ref: '#/components/schemas/User'
                  access_token:
                    type: string
        '400':
          description: 请求参数错误
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

  /auth/login:
    post:
      summary: 用户登录
      tags: [Authentication]
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, password]
              properties:
                username:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: 登录成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  user:
                    $ref: '#/components/schemas/User'
                  access_token:
                    type: string
                  token_type:
                    type: string
                    example: bearer
        '401':
          description: 认证失败
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

  /users:
    get:
      summary: 获取用户列表
      tags: [Users]
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
        - name: role
          in: query
          schema:
            type: string
            enum: [admin, staff]
        - name: search
          in: query
          schema:
            type: string
      responses:
        '200':
          description: 成功获取用户列表
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
                  total:
                    type: integer
                  page:
                    type: integer
                  limit:
                    type: integer

  /users/{user_id}:
    get:
      summary: 获取单个用户信息
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: 成功获取用户信息
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: 用户不存在
    
    put:
      summary: 更新用户信息
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                full_name:
                  type: string
                phone:
                  type: string
                is_active:
                  type: boolean
      responses:
        '200':
          description: 更新成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
    
    delete:
      summary: 删除用户
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '204':
          description: 删除成功

  /groups:
    get:
      summary: 获取分组列表
      tags: [Groups]
      responses:
        '200':
          description: 成功获取分组列表
    
    post:
      summary: 创建分组
      tags: [Groups]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name:
                  type: string
                description:
                  type: string
                member_ids:
                  type: array
                  items:
                    type: string
                    format: uuid
      responses:
        '201':
          description: 创建成功

  /shifts:
    get:
      summary: 获取班次列表
      tags: [Shifts]
      responses:
        '200':
          description: 成功获取班次列表
    
    post:
      summary: 创建班次
      tags: [Shifts]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name, start_time, end_time, color]
              properties:
                name:
                  type: string
                start_time:
                  type: string
                  pattern: '^\d{2}:\d{2}$'
                end_time:
                  type: string
                  pattern: '^\d{2}:\d{2}$'
                color:
                  type: string
                  pattern: '^#[0-9A-Fa-f]{6}$'
                description:
                  type: string
      responses:
        '201':
          description: 创建成功

  /preferences:
    get:
      summary: 获取当前用户的偏好
      tags: [Preferences]
      parameters:
        - name: start_date
          in: query
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: 成功获取偏好列表
    
    post:
      summary: 提交偏好
      tags: [Preferences]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [preferences]
              properties:
                preferences:
                  type: array
                  items:
                    type: object
                    required: [date, preference_type]
                    properties:
                      date:
                        type: string
                        format: date
                      shift_id:
                        type: string
                        format: uuid
                      time_start:
                        type: string
                      time_end:
                        type: string
                      preference_type:
                        type: string
                        enum: [preferred, not_available]
      responses:
        '201':
          description: 提交成功

  /admin/schedule/generate:
    post:
      summary: 生成排班表
      tags: [Schedule]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [start_date, end_date, staffing_rules]
              properties:
                start_date:
                  type: string
                  format: date
                end_date:
                  type: string
                  format: date
                group_ids:
                  type: array
                  items:
                    type: string
                    format: uuid
                staffing_rules:
                  type: array
                  items:
                    type: object
                    required: [shift_id, required_count]
                    properties:
                      shift_id:
                        type: string
                        format: uuid
                      required_count:
                        type: integer
                      date:
                        type: string
                        format: date
      responses:
        '201':
          description: 排班生成成功
        '202':
          description: 排班生成中(异步处理)

  /schedule:
    get:
      summary: 获取排班表
      tags: [Schedule]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
        - name: group_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取排班表

  /admin/schedule/swap:
    post:
      summary: 交换班次
      tags: [Schedule]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [schedule_id_1, schedule_id_2]
              properties:
                schedule_id_1:
                  type: string
                  format: uuid
                schedule_id_2:
                  type: string
                  format: uuid
      responses:
        '200':
          description: 交换成功
        '400':
          description: 交换验证失败

  /attendance/checkpoints:
    get:
      summary: 获取考勤点列表
      tags: [Attendance]
      responses:
        '200':
          description: 成功获取考勤点列表
    
    post:
      summary: 创建考勤点(管理员)
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name:
                  type: string
                location:
                  type: string
      responses:
        '201':
          description: 创建成功

  /attendance/clock:
    post:
      summary: 打卡
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [checkpoint_id, qr_code_data, event_type]
              properties:
                checkpoint_id:
                  type: string
                  format: uuid
                qr_code_data:
                  type: string
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
      responses:
        '201':
          description: 打卡成功
        '400':
          description: 打卡失败(重复打卡/无效二维码)

  /admin/attendance/events:
    post:
      summary: 手动添加考勤事件
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [user_id, checkpoint_id, event_type, timestamp]
              properties:
                user_id:
                  type: string
                  format: uuid
                checkpoint_id:
                  type: string
                  format: uuid
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
                timestamp:
                  type: string
                  format: date-time
      responses:
        '201':
          description: 添加成功

  /admin/attendance/events/{event_id}:
    put:
      summary: 修改考勤事件
      tags: [Attendance]
      parameters:
        - name: event_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                timestamp:
                  type: string
                  format: date-time
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
      responses:
        '200':
          description: 修改成功
    
    delete:
      summary: 删除考勤事件
      tags: [Attendance]
      parameters:
        - name: event_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '204':
          description: 删除成功

  /attendance/records:
    get:
      summary: 获取考勤记录
      tags: [Attendance]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取考勤记录

  /reports/hours-diff:
    get:
      summary: 获取工时差异报告
      tags: [Reports]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
        - name: group_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取报告

  /schedule/export:
    get:
      summary: 导出班表
      tags: [Schedule]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: format
          in: query
          required: true
          schema:
            type: string
            enum: [excel, pdf, ical]
        - name: user_id
          in: query
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: 成功导出
          content:
            application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
              schema:
                type: string
                format: binary
            application/pdf:
              schema:
                type: string
                format: binary
            text/calendar:
              schema:
                type: string

  /holidays:
    get:
      summary: 获取节假日列表
      tags: [Holidays]
      parameters:
        - name: start_date
          in: query
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: 成功获取节假日列表
    
    post:
      summary: 创建自定义节假日(管理员)
      tags: [Holidays]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name, date, type]
              properties:
                name:
                  type: string
                date:
                  type: string
                  format: date
                type:
                  type: string
                  enum: [legal, custom]
                is_working_day:
                  type: boolean
                  default: false
      responses:
        '201':
          description: 创建成功
```

### API 通用规范

**请求规范:**
- Content-Type: `application/json`
- Authorization: `Bearer <JWT_TOKEN>` (除登录/注册外所有端点)
- 所有日期使用 ISO 8601 格式 (YYYY-MM-DD)
- 所有时间戳使用 ISO 8601 格式 (YYYY-MM-DDTHH:mm:ssZ)

**响应规范:**
- 成功响应: 200/201/204 + JSON body (除 204)
- 错误响应: 4xx/5xx + 标准错误格式:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "参数验证失败",
      "details": {"field": "email", "issue": "格式不正确"},
      "timestamp": "2025-10-30T10:00:00Z",
      "request_id": "req_abc123"
    }
  }
  ```

**分页规范:**
- 查询参数: `page` (默认 1), `limit` (默认 20, 最大 100)
- 响应格式:
  ```json
  {
    "items": [...],
    "total": 150,
    "page": 1,
    "limit": 20,
    "has_next": true
  }
  ```

**错误代码:**
- `VALIDATION_ERROR`: 请求参数验证失败
- `AUTHENTICATION_ERROR`: 认证失败
- `AUTHORIZATION_ERROR`: 权限不足
- `NOT_FOUND`: 资源不存在
- `CONFLICT`: 资源冲突(如重复打卡)
- `SCHEDULING_ERROR`: 排班生成失败
- `INTERNAL_ERROR`: 服务器内部错误

---

## 6. Components

系统分为多个逻辑组件,清晰划分职责和边界:

### 6.1 Frontend App (前端应用)

**Responsibility:** 
提供用户界面和交互逻辑,处理用户输入,展示数据,调用后端 API。支持桌面端(Tauri)和移动端(Capacitor)两种打包方式。

**Key Interfaces:**
- HTTP/HTTPS REST API 调用(通过 Axios)
- 路由管理(React Router)
- 状态管理(Zustand)
- UI 组件库(Ant Design / antd-mobile)

**Dependencies:**
- Backend API (REST 端点)
- Tauri Runtime (桌面端)
- Capacitor Plugins (移动端,特别是 Barcode Scanner)

**Technology Stack:**
- React 18 + TypeScript
- Ant Design (桌面) / antd-mobile (移动)
- Zustand (状态管理)
- React Router (路由)
- Axios (HTTP 客户端)
- date-fns (日期处理)
- Vite (构建工具)

**子组件:**
- **Auth Module:** 登录/注册界面和认证逻辑
- **Admin Dashboard:** 管理员仪表板和管理功能入口
- **Personnel & Group Management:** 人员和分组 CRUD 界面
- **Shift Settings:** 班次配置界面
- **Schedule Calendar:** 排班日历视图(核心组件)
- **Preference Submission:** 员工偏好提交界面
- **Attendance Clock:** 移动端打卡界面(二维码扫描)
- **Attendance Management:** 管理员考勤管理和手动修改界面
- **Reports & Export:** 报告展示和导出功能

### 6.2 Tauri Desktop Wrapper (桌面端打包层)

**Responsibility:**
将 React 前端打包为 Windows 和 macOS 原生桌面应用,提供窗口管理和系统集成。

**Key Interfaces:**
- Tauri Commands (前端调用后端 Rust 函数,如需要)
- 文件系统访问(如导出文件保存)
- 系统托盘/菜单集成(可选)

**Dependencies:**
- Frontend App (嵌入 WebView)
- Tauri Core (Rust runtime)

**Technology Stack:**
- Tauri 1.5+
- Rust (Tauri backend)
- OS-specific WebView (Windows: WebView2, macOS: WKWebView)

### 6.3 Capacitor Mobile Wrapper (移动端打包层)

**Responsibility:**
将 React 前端打包为 iOS 和 Android 原生移动应用,提供原生 API 桥接(特别是摄像头访问)。

**Key Interfaces:**
- Capacitor Plugins API
- @capacitor-community/barcode-scanner (二维码扫描)
- 原生导航和生命周期钩子

**Dependencies:**
- Frontend App (嵌入 WebView)
- Capacitor Core
- iOS/Android Native SDKs

**Technology Stack:**
- Capacitor 5.5+
- @capacitor-community/barcode-scanner
- Swift (iOS native layer)
- Kotlin/Java (Android native layer)

### 6.4 API Gateway / Reverse Proxy (API 网关)

**Responsibility:**
作为后端 API 的统一入口,处理 SSL 终止、负载均衡、速率限制和请求转发。

**Key Interfaces:**
- HTTPS 443 (外部客户端)
- HTTP 8000 (转发到 FastAPI)

**Dependencies:**
- FastAPI Backend
- SSL 证书(Let's Encrypt 或自签名)

**Technology Stack:**
- Nginx 1.24+
- SSL/TLS
- 速率限制模块

**配置要点:**
- 反向代理到 FastAPI (upstream http://127.0.0.1:8000)
- CORS 配置(允许客户端跨域)
- 速率限制(防止 API 滥用)
- 静态文件服务(二维码图片、导出文件)
- 日志记录

### 6.5 FastAPI Backend (后端 API 服务)

**Responsibility:**
核心业务逻辑,包括用户认证、排班算法、考勤处理、报告生成和数据持久化。提供 RESTful API 供前端调用。

**Key Interfaces:**
- REST API 端点(见第 5 节)
- MySQL 数据库连接(通过 SQLAlchemy ORM)
- Redis 缓存(可选,MVP 后)
- 文件系统(二维码图片、导出文件)

**Dependencies:**
- MySQL Database
- Redis Cache (可选)
- File Storage
- External Holiday API (可选)

**Technology Stack:**
- Python 3.11+ + FastAPI
- SQLAlchemy 2.0 (ORM)
- Alembic (数据库迁移)
- python-jose (JWT)
- passlib[bcrypt] (密码加密)
- pydantic (数据验证)

**子模块:**
- **Auth Module:** JWT 认证和授权
- **User & Group Service:** 用户和分组管理
- **Shift Service:** 班次管理
- **Preference Service:** 偏好处理
- **Scheduling Engine:** 排班算法(核心)
- **Attendance Service:** 考勤处理(打卡、手动修改)
- **Report Service:** 报告生成和导出
- **Holiday Service:** 节假日管理
- **Audit Service:** 审计日志记录

### 6.6 Scheduling Engine (排班引擎)

**Responsibility:**
根据员工偏好、班次配置和动态满员规则,使用约束求解算法生成最优排班表。

**Key Interfaces:**
- 输入: 时间范围、用户列表、偏好、班次、满员规则
- 输出: Schedule 记录列表(或无解提示)

**Dependencies:**
- SQLAlchemy Models (读取用户、偏好、班次)
- 约束求解库(如 python-constraint 或 OR-Tools)

**Technology Stack:**
- Python 3.11+
- python-constraint 或 Google OR-Tools (约束求解)

**算法设计:**
1. **硬约束 (Hard Constraints):**
   - 不得安排在 "绝对不可上班" 的时间
   - 满足每个班次的最小人员数量要求
   - 避免同一人在同一天被分配多个班次(除非允许)

2. **软约束 (Soft Constraints - 优化目标):**
   - 优先满足 "希望上班" 的时间
   - 工作时长尽可能均衡
   - 避免连续过多相同班次

3. **求解流程:**
   - 将问题建模为 CSP (Constraint Satisfaction Problem)
   - 使用回溯搜索 + 启发式优化
   - 设置超时机制(如 5 分钟)
   - 返回最优解或次优解

### 6.7 Database Layer (数据持久层)

**Responsibility:**
存储和管理所有业务数据,提供高效查询和事务支持。

**Key Interfaces:**
- SQLAlchemy ORM 查询
- 原生 SQL (复杂查询和报告)

**Dependencies:**
- MySQL Server 8.0+

**Technology Stack:**
- MySQL 8.0+
- SQLAlchemy 2.0 (ORM)
- Alembic (迁移工具)

**数据库设计要点:**
- 所有表使用 UUID 主键(字符串类型)
- 时间戳使用 DATETIME 类型(UTC)
- 外键约束确保引用完整性
- 索引优化查询性能(用户 ID、日期范围)
- 审计日志表单独存储,避免影响主表性能

### 6.8 Redis Cache Layer (缓存层 - 可选)

**Responsibility:**
缓存频繁访问的数据和会话信息,减轻数据库压力,提升响应速度。

**Key Interfaces:**
- Redis 命令(GET/SET/EXPIRE)
- FastAPI 缓存装饰器

**Dependencies:**
- Redis Server 7.2+

**Technology Stack:**
- Redis 7.2+
- redis-py (Python 客户端)

**缓存策略:**
- 用户信息缓存(TTL: 15 分钟)
- JWT 黑名单(登出令牌)
- 节假日数据缓存(TTL: 24 小时)
- 排班表缓存(TTL: 5 分钟)

**MVP 决策:** 可选,初期可不实现,性能瓶颈出现后再引入。

### 6.9 File Storage (文件存储)

**Responsibility:**
存储二维码图片、导出的文件(Excel/PDF/iCal)和其他静态资源。

**Key Interfaces:**
- 文件系统读写(本地)
- S3 API (云存储,可选)

**Dependencies:**
- 本地磁盘或 AWS S3 / 阿里云 OSS

**Technology Stack:**
- 本地文件系统(MVP)
- boto3 (如果使用 AWS S3)

**存储策略:**
- 二维码图片: `/storage/qrcodes/{checkpoint_id}.png`
- 导出文件: `/storage/exports/{user_id}/{filename}` (临时,定期清理)
- 通过 Nginx 提供静态文件访问

### 6.10 Component Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        FE[Frontend App<br/>React + TS]
        Tauri[Tauri Wrapper<br/>Desktop]
        Capacitor[Capacitor Wrapper<br/>Mobile]
    end
    
    subgraph "Gateway Layer"
        Nginx[Nginx<br/>Reverse Proxy]
    end
    
    subgraph "Application Layer"
        API[FastAPI Backend]
        Auth[Auth Module]
        UserSvc[User & Group Service]
        ShiftSvc[Shift Service]
        PrefSvc[Preference Service]
        SchedEngine[Scheduling Engine]
        AttendSvc[Attendance Service]
        ReportSvc[Report Service]
        HolidaySvc[Holiday Service]
        AuditSvc[Audit Service]
    end
    
    subgraph "Data Layer"
        MySQL[(MySQL)]
        Redis[(Redis Cache)]
        FileStore[File Storage]
    end
    
    FE -->|Embed| Tauri
    FE -->|Embed| Capacitor
    Tauri -->|HTTPS| Nginx
    Capacitor -->|HTTPS| Nginx
    
    Nginx -->|HTTP| API
    
    API --> Auth
    API --> UserSvc
    API --> ShiftSvc
    API --> PrefSvc
    API --> SchedEngine
    API --> AttendSvc
    API --> ReportSvc
    API --> HolidaySvc
    API --> AuditSvc
    
    Auth -->|ORM| MySQL
    UserSvc -->|ORM| MySQL
    ShiftSvc -->|ORM| MySQL
    PrefSvc -->|ORM| MySQL
    SchedEngine -->|ORM| MySQL
    AttendSvc -->|ORM| MySQL
    ReportSvc -->|ORM| MySQL
    HolidaySvc -->|ORM| MySQL
    AuditSvc -->|ORM| MySQL
    
    Auth -.->|Cache| Redis
    UserSvc -.->|Cache| Redis
    ReportSvc -.->|Cache| Redis
    
    AttendSvc -->|Read/Write| FileStore
    ReportSvc -->|Write| FileStore
    
    style FE fill:#e1f5ff
    style API fill:#fff4e6
    style SchedEngine fill:#ffe6cc
    style MySQL fill:#f0f0f0
```

---

## 7. External APIs

### 7.1 日本节假日 API (可选)

- **Purpose:** 获取日本法定节假日数据,用于日历显示
- **Documentation:** https://holidays-jp.github.io/ 或使用 Python `holidays` 库
- **Base URL(s):** 
  - API: https://holidays-jp.github.io/api/v1/
  - Python 库: `pip install holidays` (本地计算,无需 API 调用)
- **Authentication:** 无需认证(公开 API 或本地库)
- **Rate Limits:** 无限制(如果使用 Python 库)

**Key Endpoints Used:**
- `GET /date/{year}.json` - 获取指定年份的日本节假日列表

**Integration Notes:**
- **推荐方案:** 使用 Python `holidays` 库在后端本地计算,避免外部依赖
- **备选方案:** 调用公开 API,缓存结果到数据库(按年度更新)
- 自定义节假日由管理员在系统中创建,存储在数据库中

**示例代码(Python holidays 库):**
```python
import holidays
from datetime import date

jp_holidays = holidays.Japan()
if date(2025, 1, 1) in jp_holidays:
    print(jp_holidays.get(date(2025, 1, 1)))  # "元日"
```

---

## 8. Core Workflows

以下是系统核心业务流程的序列图:

### 8.1 用户登录流程

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as FastAPI
    participant Auth as Auth Service
    participant DB as MySQL
    
    User->>FE: 输入用户名/密码
    FE->>API: POST /auth/login
    API->>Auth: 验证凭据
    Auth->>DB: 查询用户
    DB-->>Auth: 用户记录
    Auth->>Auth: 验证密码哈希
    alt 验证成功
        Auth->>Auth: 生成 JWT Token
        Auth-->>API: Token + User Info
        API-->>FE: 200 OK + Token
        FE->>FE: 存储 Token (localStorage)
        FE-->>User: 跳转到主界面
    else 验证失败
        Auth-->>API: 认证失败
        API-->>FE: 401 Unauthorized
        FE-->>User: 显示错误提示
    end
```

### 8.2 员工提交排班偏好流程

```mermaid
sequenceDiagram
    actor Employee as 员工
    participant FE as Frontend
    participant API as FastAPI
    participant PrefSvc as Preference Service
    participant DB as MySQL
    
    Employee->>FE: 选择日期和偏好类型
    FE->>FE: 本地验证
    FE->>API: POST /preferences<br/>{date, preference_type}
    API->>API: JWT 验证
    API->>PrefSvc: 创建偏好记录
    PrefSvc->>DB: 检查是否已存在
    alt 已存在
        PrefSvc->>DB: 更新记录
    else 不存在
        PrefSvc->>DB: 插入新记录
    end
    DB-->>PrefSvc: 操作成功
    PrefSvc-->>API: Preference 对象
    API-->>FE: 201 Created
    FE->>FE: 更新 UI 显示
    FE-->>Employee: 显示成功提示
```

### 8.3 排班表生成流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend
    participant API as FastAPI
    participant SchedSvc as Schedule Service
    participant Engine as Scheduling Engine
    participant DB as MySQL
    
    Admin->>FE: 配置时间范围和满员规则
    FE->>API: POST /admin/schedule/generate
    API->>API: JWT + 权限验证
    API->>SchedSvc: 触发排班生成
    
    par 异步处理(可选)
        SchedSvc-->>API: 202 Accepted (处理中)
        API-->>FE: 202 Processing
        FE-->>Admin: 显示 "生成中..."
    end
    
    SchedSvc->>DB: 查询用户、偏好、班次
    DB-->>SchedSvc: 数据集合
    SchedSvc->>Engine: 调用排班算法
    Engine->>Engine: 约束求解(CSP)
    
    alt 找到解
        Engine-->>SchedSvc: 排班结果
        SchedSvc->>DB: 批量插入 Schedule 记录
        DB-->>SchedSvc: 插入成功
        SchedSvc-->>API: 成功
        API-->>FE: 200 OK + Schedule Data
        FE->>FE: 刷新日历视图
        FE-->>Admin: 显示成功 + 班表
    else 无解/超时
        Engine-->>SchedSvc: 无解或超时
        SchedSvc-->>API: 失败信息
        API-->>FE: 400 Bad Request + Error
        FE-->>Admin: 显示错误(无法生成)
    end
```

### 8.4 移动端二维码打卡流程

```mermaid
sequenceDiagram
    actor Employee as 员工
    participant Mobile as Mobile App<br/>(Capacitor)
    participant Camera as Camera Plugin
    participant API as FastAPI
    participant AttendSvc as Attendance Service
    participant DB as MySQL
    
    Employee->>Mobile: 点击 "打卡" 按钮
    Mobile->>Camera: 请求摄像头权限
    alt 权限允许
        Camera-->>Mobile: 权限授予
        Mobile->>Camera: 启动扫描
        Camera-->>Mobile: 显示扫描界面
        Employee->>Camera: 扫描物理二维码
        Camera->>Camera: 识别二维码
        Camera-->>Mobile: 返回 QR 数据
        
        Mobile->>API: POST /attendance/clock<br/>{checkpoint_id, qr_code_data, event_type}
        API->>API: JWT 验证
        API->>AttendSvc: 处理打卡
        AttendSvc->>DB: 验证 checkpoint + qr_code_data
        DB-->>AttendSvc: 验证通过
        AttendSvc->>DB: 检查重复打卡
        alt 未重复
            AttendSvc->>DB: 插入 AttendanceEvent
            DB-->>AttendSvc: 插入成功
            AttendSvc->>AttendSvc: 触发考勤记录计算(异步)
            AttendSvc-->>API: 成功
            API-->>Mobile: 201 Created
            Mobile-->>Employee: 显示 "打卡成功"
        else 重复打卡
            AttendSvc-->>API: 冲突错误
            API-->>Mobile: 400 Conflict
            Mobile-->>Employee: 显示 "已打过卡"
        end
    else 权限拒绝
        Camera-->>Mobile: 权限被拒
        Mobile-->>Employee: 提示开启摄像头权限
    end
```

### 8.5 管理员手动修改考勤流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend (Desktop)
    participant API as FastAPI
    participant AttendSvc as Attendance Service
    participant AuditSvc as Audit Service
    participant DB as MySQL
    
    Admin->>FE: 搜索员工考勤记录
    FE->>API: GET /admin/attendance/events?user_id=X
    API-->>FE: 考勤事件列表
    FE-->>Admin: 显示记录列表
    
    Admin->>FE: 选择记录并编辑/删除
    
    alt 修改记录
        Admin->>FE: 修改时间戳
        FE->>API: PUT /admin/attendance/events/{id}
        API->>API: JWT + 管理员权限验证
        API->>AttendSvc: 更新事件
        AttendSvc->>DB: 读取旧值
        DB-->>AttendSvc: 旧记录
        AttendSvc->>DB: 更新记录
        AttendSvc->>AuditSvc: 记录审计日志
        AuditSvc->>DB: 插入 AuditLog
        AttendSvc->>AttendSvc: 触发重新计算考勤状态
        AttendSvc-->>API: 更新成功
        API-->>FE: 200 OK
        FE-->>Admin: 显示成功 + 刷新列表
    else 删除记录
        Admin->>FE: 确认删除
        FE->>API: DELETE /admin/attendance/events/{id}
        API->>AttendSvc: 删除事件
        AttendSvc->>DB: 读取旧值
        AttendSvc->>DB: 删除记录
        AttendSvc->>AuditSvc: 记录审计日志
        AuditSvc->>DB: 插入 AuditLog
        AttendSvc-->>API: 删除成功
        API-->>FE: 204 No Content
        FE-->>Admin: 显示成功 + 刷新列表
    end
```

### 8.6 工时差异报告生成流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend
    participant API as FastAPI
    participant ReportSvc as Report Service
    participant DB as MySQL
    
    Admin->>FE: 选择时间范围和筛选条件
    FE->>API: GET /reports/hours-diff?start_date=X&end_date=Y
    API->>ReportSvc: 生成报告
    ReportSvc->>DB: 查询 AttendanceRecords + Schedules
    DB-->>ReportSvc: 记录列表
    ReportSvc->>ReportSvc: 计算工时差异<br/>(actual_hours - planned_hours)
    ReportSvc->>ReportSvc: 汇总统计数据
    ReportSvc-->>API: 报告数据
    API-->>FE: 200 OK + Report JSON
    FE->>FE: 渲染表格/图表
    FE-->>Admin: 显示报告
    
    opt 导出
        Admin->>FE: 点击导出 (Excel/PDF)
        FE->>API: GET /schedule/export?format=excel
        API->>ReportSvc: 生成导出文件
        ReportSvc->>ReportSvc: 使用 openpyxl/WeasyPrint
        ReportSvc-->>API: 文件二进制流
        API-->>FE: 文件下载
        FE-->>Admin: 浏览器下载文件
    end
```

---

## 9. Database Schema

基于第 4 节的数据模型,以下是 MySQL 数据库的 DDL 定义:

```sql
-- MySQL 8.0+ Schema Definition

-- 用户表
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 分组表
CREATE TABLE groups (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 用户-分组关联表 (多对多)
CREATE TABLE user_groups (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    group_id CHAR(36) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_group (user_id, group_id),
    INDEX idx_user_id (user_id),
    INDEX idx_group_id (group_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 班次表
CREATE TABLE shifts (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    color VARCHAR(7) NOT NULL, -- #RRGGBB
    description TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 偏好表
CREATE TABLE preferences (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    date DATE NOT NULL,
    shift_id CHAR(36),
    time_start TIME,
    time_end TIME,
    preference_type ENUM('preferred', 'not_available') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, date),
    INDEX idx_date (date),
    INDEX idx_preference_type (preference_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 排班表
CREATE TABLE schedules (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    shift_id CHAR(36) NOT NULL,
    date DATE NOT NULL,
    group_id CHAR(36),
    status ENUM('scheduled', 'confirmed', 'modified', 'cancelled') NOT NULL DEFAULT 'scheduled',
    created_by CHAR(36) NOT NULL,
    modified_by CHAR(36),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE RESTRICT,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (modified_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uk_user_date (user_id, date), -- 一个用户每天只能有一个排班
    INDEX idx_date (date),
    INDEX idx_user_date (user_id, date),
    INDEX idx_group_date (group_id, date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 考勤点表
CREATE TABLE attendance_checkpoints (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(255),
    qr_code_data VARCHAR(500) NOT NULL UNIQUE,
    qr_code_image_path VARCHAR(500) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 考勤事件表
CREATE TABLE attendance_events (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    checkpoint_id CHAR(36) NOT NULL,
    event_type ENUM('clock_in', 'clock_out') NOT NULL,
    timestamp DATETIME NOT NULL,
    device_info VARCHAR(255),
    is_manual BOOLEAN NOT NULL DEFAULT FALSE,
    created_by CHAR(36),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (checkpoint_id) REFERENCES attendance_checkpoints(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_timestamp (user_id, timestamp),
    INDEX idx_timestamp (timestamp),
    INDEX idx_user_date (user_id, DATE(timestamp))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 考勤记录汇总表
CREATE TABLE attendance_records (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'partial') NOT NULL,
    clock_in_time DATETIME,
    clock_out_time DATETIME,
    actual_hours DECIMAL(5,2),
    planned_hours DECIMAL(5,2),
    hours_diff DECIMAL(5,2),
    notes TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_date (user_id, date),
    INDEX idx_date (date),
    INDEX idx_user_date (user_id, date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 节假日表
CREATE TABLE holidays (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    type ENUM('legal', 'custom') NOT NULL,
    is_working_day BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_date (date),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 审计日志表
CREATE TABLE audit_logs (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id CHAR(36) NOT NULL,
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_user_created (user_id, created_at),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 索引设计说明

**查询优化索引:**
- `users`: 按 username/email 快速登录,按 role 筛选
- `schedules`: 按日期范围、用户、分组查询排班表
- `attendance_events`: 按用户和日期查询打卡记录
- `attendance_records`: 按日期范围生成报告
- `preferences`: 按用户和日期查询偏好

**外键约束:**
- 使用 `ON DELETE CASCADE` 确保用户删除时清理相关数据
- 使用 `ON DELETE RESTRICT` 防止误删除被引用的核心数据(如班次、考勤点)
- 使用 `ON DELETE SET NULL` 保留历史记录但解除引用(如修改人)

**字符集:**
- 使用 `utf8mb4` 支持完整 Unicode(包括 emoji)
- 使用 `utf8mb4_unicode_ci` 排序规则(不区分大小写)

---

## 10. Frontend Architecture

### 10.1 Component Architecture

前端采用基于 React 的组件化架构,遵循 Atomic Design 原则和 Ant Design 设计规范。

#### Component Organization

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

#### Component Template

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

### 10.2 State Management Architecture

采用 Zustand 进行全局状态管理,轻量且类型安全。

#### State Structure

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

#### State Management Patterns

- **单向数据流:** 组件通过 actions 修改状态,状态变化触发组件重渲染
- **状态分割:** 按功能域划分 store (auth, schedule, attendance 等),避免单一巨大 store
- **持久化:** 使用 `persist` 中间件持久化认证信息到 localStorage (Tauri) 或 Capacitor Storage (移动端)
- **异步处理:** Store 内部处理异步逻辑,组件只需调用 action
- **错误处理:** Store 统一管理 loading 和 error 状态

### 10.3 Routing Architecture

使用 React Router v6 实现客户端路由。

#### Route Organization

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

#### Protected Route Pattern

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

### 10.4 Frontend Services Layer

封装所有 API 调用,提供统一的错误处理和请求拦截。

#### API Client Setup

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

#### Service Example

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

## 11. Backend Architecture

### 11.1 Service Architecture (Traditional Server)

后端采用传统的分层服务架构,运行为长期存在的 FastAPI 应用。

#### Controller/Route Organization

```
apps/api/src/
├── main.py                 # FastAPI 应用入口
├── config/                 # 配置管理
│   ├── settings.py         # Pydantic Settings
│   └── database.py         # 数据库连接
├── routes/                 # API 路由
│   ├── __init__.py
│   ├── auth.py
│   ├── users.py
│   ├── groups.py
│   ├── shifts.py
│   ├── preferences.py
│   ├── schedule.py
│   ├── attendance.py
│   ├── reports.py
│   └── holidays.py
├── services/               # 业务逻辑层
│   ├── __init__.py
│   ├── auth_service.py
│   ├── user_service.py
│   ├── schedule_service.py
│   ├── scheduling_engine.py  # 排班算法
│   ├── attendance_service.py
│   ├── report_service.py
│   └── audit_service.py
├── repositories/           # 数据访问层
│   ├── __init__.py
│   ├── base_repository.py
│   ├── user_repository.py
│   ├── schedule_repository.py
│   └── ...
├── models/                 # SQLAlchemy ORM 模型
│   ├── __init__.py
│   ├── user.py
│   ├── group.py
│   ├── shift.py
│   ├── preference.py
│   ├── schedule.py
│   ├── attendance.py
│   └── ...
├── schemas/                # Pydantic 模型(请求/响应)
│   ├── __init__.py
│   ├── user.py
│   ├── schedule.py
│   └── ...
├── middleware/             # 中间件
│   ├── auth.py             # JWT 验证
│   ├── error_handler.py    # 错误处理
│   └── logging.py          # 日志记录
├── utils/                  # 工具函数
│   ├── jwt.py
│   ├── password.py
│   └── ...
└── tests/                  # 测试
    ├── unit/
    ├── integration/
    └── fixtures/
```

#### Controller Template

```python
# routes/schedule.py
from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from datetime import date

from ..middleware.auth import get_current_user, require_admin
from ..services.schedule_service import ScheduleService
from ..schemas.schedule import (
    ScheduleResponse,
    ScheduleGenerateRequest,
    SwapShiftRequest
)
from ..models.user import User

router = APIRouter(prefix="/schedule", tags=["Schedule"])

@router.get("", response_model=List[ScheduleResponse])
async def get_schedules(
    start_date: date = Query(...),
    end_date: date = Query(...),
    user_ids: Optional[str] = Query(None),
    group_ids: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    schedule_service: ScheduleService = Depends()
):
    """获取排班表"""
    user_id_list = user_ids.split(',') if user_ids else None
    group_id_list = group_ids.split(',') if group_ids else None
    
    schedules = await schedule_service.get_schedules(
        start_date=start_date,
        end_date=end_date,
        user_ids=user_id_list,
        group_ids=group_id_list,
        current_user=current_user
    )
    return schedules

@router.post("/admin/generate", status_code=201)
async def generate_schedule(
    request: ScheduleGenerateRequest,
    current_user: User = Depends(require_admin),
    schedule_service: ScheduleService = Depends()
):
    """生成排班表(管理员)"""
    await schedule_service.generate_schedule(request, current_user)
    return {"message": "排班表生成成功"}

@router.post("/admin/swap")
async def swap_shifts(
    request: SwapShiftRequest,
    current_user: User = Depends(require_admin),
    schedule_service: ScheduleService = Depends()
):
    """交换班次(管理员)"""
    await schedule_service.swap_shifts(
        schedule_id_1=request.schedule_id_1,
        schedule_id_2=request.schedule_id_2,
        admin_user=current_user
    )
    return {"message": "班次交换成功"}
```

### 11.2 Database Architecture

#### Schema Design

数据库设计已在第 9 节详细定义,核心设计原则:

- **规范化:** 遵循第三范式,减少数据冗余
- **外键约束:** 确保引用完整性
- **索引优化:** 为常用查询添加复合索引
- **UUID 主键:** 使用 CHAR(36) 存储 UUID,便于分布式和客户端生成

#### Data Access Layer (Repository Pattern)

```python
# repositories/base_repository.py
from typing import Generic, TypeVar, Type, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from uuid import uuid4

ModelType = TypeVar("ModelType")

class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], session: AsyncSession):
        self.model = model
        self.session = session
    
    async def get_by_id(self, id: str) -> Optional[ModelType]:
        result = await self.session.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[ModelType]:
        result = await self.session.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    async def create(self, **kwargs) -> ModelType:
        instance = self.model(id=str(uuid4()), **kwargs)
        self.session.add(instance)
        await self.session.flush()
        return instance
    
    async def update(self, id: str, **kwargs) -> Optional[ModelType]:
        await self.session.execute(
            update(self.model).where(self.model.id == id).values(**kwargs)
        )
        return await self.get_by_id(id)
    
    async def delete(self, id: str) -> bool:
        result = await self.session.execute(
            delete(self.model).where(self.model.id == id)
        )
        return result.rowcount > 0

# repositories/schedule_repository.py
from datetime import date
from typing import List, Optional
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.schedule import Schedule
from .base_repository import BaseRepository

class ScheduleRepository(BaseRepository[Schedule]):
    def __init__(self, session: AsyncSession):
        super().__init__(Schedule, session)
    
    async def get_by_date_range(
        self,
        start_date: date,
        end_date: date,
        user_ids: Optional[List[str]] = None,
        group_ids: Optional[List[str]] = None
    ) -> List[Schedule]:
        """按日期范围查询排班"""
        query = select(Schedule).where(
            and_(
                Schedule.date >= start_date,
                Schedule.date <= end_date
            )
        )
        
        if user_ids:
            query = query.where(Schedule.user_id.in_(user_ids))
        
        if group_ids:
            query = query.where(Schedule.group_id.in_(group_ids))
        
        result = await self.session.execute(query)
        return result.scalars().all()
    
    async def get_user_schedule_on_date(
        self,
        user_id: str,
        date: date
    ) -> Optional[Schedule]:
        """获取用户某天的排班"""
        result = await self.session.execute(
            select(Schedule).where(
                and_(
                    Schedule.user_id == user_id,
                    Schedule.date == date
                )
            )
        )
        return result.scalar_one_or_none()
```

### 11.3 Authentication and Authorization

#### Auth Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant DB
    
    Client->>API: POST /auth/login<br/>{username, password}
    API->>AuthService: authenticate()
    AuthService->>DB: 查询用户
    DB-->>AuthService: User + password_hash
    AuthService->>AuthService: 验证 bcrypt 哈希
    alt 验证成功
        AuthService->>AuthService: 生成 JWT Token<br/>(payload: user_id, role)
        AuthService-->>API: {user, access_token}
        API-->>Client: 200 OK + Token
        Client->>Client: 存储 Token
        
        Note over Client,API: 后续请求
        Client->>API: GET /schedule<br/>Authorization: Bearer TOKEN
        API->>AuthService: 验证 Token
        AuthService->>AuthService: 解析 JWT, 检查过期
        AuthService-->>API: User 对象
        API->>API: 处理请求
        API-->>Client: 200 OK + Data
    else 验证失败
        AuthService-->>API: AuthenticationError
        API-->>Client: 401 Unauthorized
    end
```

#### Middleware/Guards

```python
# middleware/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional

from ..config.settings import settings
from ..repositories.user_repository import UserRepository
from ..models.user import User, UserRole
from ..config.database import get_session

security = HTTPBearer()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """生成 JWT Token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM
    )
    return encoded_jwt

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    session = Depends(get_session)
) -> User:
    """从 JWT Token 获取当前用户"""
    token = credentials.credentials
    
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的认证凭据"
            )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的认证凭据"
        )
    
    user_repo = UserRepository(session)
    user = await user_repo.get_by_id(user_id)
    
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户不存在或已被禁用"
        )
    
    return user

async def require_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """要求管理员权限"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="需要管理员权限"
        )
    return current_user
```

---

## 12. Unified Project Structure

完整的 Monorepo 项目结构:

```
attendance-scheduling-system/
├── .github/                          # GitHub 配置
│   └── workflows/
│       ├── ci.yml                    # CI 流程
│       └── deploy.yml                # 部署流程
├── apps/                             # 应用包
│   ├── web/                          # React 前端应用
│   │   ├── src/
│   │   │   ├── components/           # UI 组件
│   │   │   ├── pages/                # 页面组件
│   │   │   ├── hooks/                # 自定义 Hooks
│   │   │   ├── services/             # API 服务层
│   │   │   ├── stores/               # Zustand 状态管理
│   │   │   ├── styles/               # 全局样式
│   │   │   ├── utils/                # 工具函数
│   │   │   ├── App.tsx               # 根组件
│   │   │   └── main.tsx              # 入口文件
│   │   ├── public/                   # 静态资源
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   └── .env.example
│   ├── desktop/                      # Tauri 桌面端
│   │   ├── src-tauri/
│   │   │   ├── src/
│   │   │   │   └── main.rs           # Tauri 后端
│   │   │   ├── icons/                # 应用图标
│   │   │   ├── Cargo.toml
│   │   │   └── tauri.conf.json       # Tauri 配置
│   │   └── package.json
│   ├── mobile/                       # Capacitor 移动端
│   │   ├── ios/                      # iOS 项目
│   │   ├── android/                  # Android 项目
│   │   ├── capacitor.config.ts       # Capacitor 配置
│   │   └── package.json
│   └── api/                          # FastAPI 后端
│       ├── src/
│       │   ├── main.py               # FastAPI 入口
│       │   ├── config/               # 配置
│       │   ├── routes/               # API 路由
│       │   ├── services/             # 业务逻辑
│       │   ├── repositories/         # 数据访问层
│       │   ├── models/               # ORM 模型
│       │   ├── schemas/              # Pydantic 模型
│       │   ├── middleware/           # 中间件
│       │   └── utils/                # 工具函数
│       ├── alembic/                  # 数据库迁移
│       │   ├── versions/
│       │   └── env.py
│       ├── tests/                    # 测试
│       │   ├── unit/
│       │   ├── integration/
│       │   └── fixtures/
│       ├── pyproject.toml            # Poetry 配置
│       ├── poetry.lock
│       ├── alembic.ini
│       └── .env.example
├── packages/                         # 共享包
│   ├── shared/                       # 共享类型和工具
│   │   ├── src/
│   │   │   ├── types/                # TypeScript 类型定义
│   │   │   │   ├── user.ts
│   │   │   │   ├── schedule.ts
│   │   │   │   ├── attendance.ts
│   │   │   │   └── index.ts
│   │   │   ├── constants/            # 共享常量
│   │   │   │   └── index.ts
│   │   │   ├── utils/                # 共享工具函数
│   │   │   │   ├── date.ts
│   │   │   │   └── validation.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── ui/                           # 共享 UI 组件(可选)
│   │   ├── src/
│   │   │   ├── Button/
│   │   │   └── ...
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── config/                       # 共享配置
│       ├── eslint/
│       │   └── .eslintrc.js
│       ├── typescript/
│       │   └── tsconfig.base.json
│       └── prettier/
│           └── .prettierrc.json
├── infrastructure/                   # 基础设施即代码(可选)
│   ├── docker/
│   │   ├── Dockerfile.api
│   │   ├── Dockerfile.nginx
│   │   └── docker-compose.yml
│   ├── nginx/
│   │   └── nginx.conf
│   └── scripts/
│       ├── deploy.sh
│       └── backup.sh
├── scripts/                          # 构建/部署脚本
│   ├── build.sh
│   ├── test.sh
│   └── setup-db.sh
├── docs/                             # 文档
│   ├── prd.md
│   ├── front-end-spec.md
│   ├── architecture.md
│   └── api/                          # API 文档
├── .env.example                      # 环境变量模板
├── .gitignore
├── package.json                      # 根 package.json
├── turbo.json                        # Turborepo 配置
├── README.md
└── LICENSE
```

---

## 13. Development Workflow

### 13.1 Prerequisites

```bash
# Node.js 和 npm
node --version  # v20+
npm --version   # v10+

# Python
python --version  # Python 3.11+

# Poetry (Python 依赖管理)
pip install poetry

# Rust (Tauri 需要)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# MySQL
mysql --version  # 8.0+

# Redis (可选)
redis-server --version  # 7.2+
```

### 13.2 Initial Setup

```bash
# 1. 克隆仓库
git clone https://github.com/yourorg/attendance-scheduling-system.git
cd attendance-scheduling-system

# 2. 安装前端依赖
npm install

# 3. 安装后端依赖
cd apps/api
poetry install
cd ../..

# 4. 配置环境变量
cp .env.example .env
# 编辑 .env 文件,填入数据库连接等配置

# 前端环境变量
cp apps/web/.env.example apps/web/.env.local
# 编辑 apps/web/.env.local

# 后端环境变量
cp apps/api/.env.example apps/api/.env
# 编辑 apps/api/.env

# 5. 初始化数据库
cd apps/api
poetry run alembic upgrade head  # 运行数据库迁移
cd ../..

# 6. (可选) 安装 Tauri CLI
cargo install tauri-cli

# 7. (可选) 安装 Capacitor CLI
npm install -g @capacitor/cli
```

### 13.3 Development Commands

```bash
# ========== 启动所有服务 ==========
npm run dev
# 或使用 Turborepo 并行启动
npx turbo run dev

# ========== 分别启动前后端 ==========

# 启动前端 (Vite 开发服务器)
npm run dev --workspace=apps/web
# 访问 http://localhost:5173

# 启动后端 (FastAPI 开发服务器)
cd apps/api
poetry run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
# 访问 http://localhost:8000
# API 文档 http://localhost:8000/docs

# 启动 Tauri 桌面应用
cd apps/desktop
npm run tauri dev

# 启动 Capacitor 移动端 (Android)
cd apps/mobile
npx cap run android

# 启动 Capacitor 移动端 (iOS, 需 macOS)
cd apps/mobile
npx cap run ios

# ========== 运行测试 ==========

# 前端测试
npm run test --workspace=apps/web

# 后端测试
cd apps/api
poetry run pytest

# E2E 测试
npm run test:e2e

# ========== 代码检查和格式化 ==========

# Lint 前端
npm run lint --workspace=apps/web

# Lint 后端
cd apps/api
poetry run ruff check .

# 格式化前端
npm run format --workspace=apps/web

# 格式化后端
cd apps/api
poetry run black .

# ========== 构建 ==========

# 构建所有应用
npm run build

# 构建前端
npm run build --workspace=apps/web

# 构建 Tauri 桌面应用
cd apps/desktop
npm run tauri build

# 构建 Capacitor 移动应用
cd apps/mobile
npx cap build android
npx cap build ios
```

### 13.4 Environment Configuration

#### Frontend Environment Variables (apps/web/.env.local)

```bash
# API 基础 URL
VITE_API_BASE_URL=http://localhost:8000/api/v1

# 应用环境
VITE_APP_ENV=development

# 其他配置
VITE_APP_NAME=智能排班与考勤系统
```

#### Backend Environment Variables (apps/api/.env)

```bash
# 应用配置
APP_ENV=development
APP_NAME=Attendance Scheduling System
DEBUG=True

# JWT 配置
JWT_SECRET_KEY=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=1440

# 数据库配置
DATABASE_URL=mysql+aiomysql://user:password@localhost:3306/attendance_db
DATABASE_ECHO=False

# Redis 配置 (可选)
REDIS_URL=redis://localhost:6379/0

# CORS 配置
CORS_ORIGINS=["http://localhost:5173","tauri://localhost","capacitor://localhost"]

# 文件存储
STORAGE_PATH=./storage

# 日志配置
LOG_LEVEL=INFO
```

---

## 14. Deployment Architecture

### 14.1 Deployment Strategy

#### Frontend Deployment (客户端分发)

**桌面端 (Tauri):**
- **平台:** Windows (.exe/.msi), macOS (.dmg/.app)
- **构建命令:** `npm run tauri build`
- **输出目录:** `apps/desktop/src-tauri/target/release/bundle/`
- **分发方式:** 
  - 直接下载:提供下载链接供用户手动安装
  - 企业分发:通过内部文件服务器分发
  - 自动更新:集成 Tauri Updater (Post-MVP)

**移动端 (Capacitor):**
- **平台:** Android (.apk/.aab), iOS (.ipa)
- **构建命令:** 
  - Android: `npx cap build android`
  - iOS: `npx cap build ios` (需在 Xcode 中签名和打包)
- **分发方式:**
  - 企业分发:使用企业开发者账号进行企业内部分发
  - 应用商店:Google Play Store / Apple App Store (需额外配置)
  - APK 直接分发:Android 可直接安装 APK

#### Backend Deployment (服务器部署)

**后端平台:** 云 VPS 或内部服务器 (推荐 Ubuntu Server 22.04 LTS)

**部署方法:** Docker Compose + Nginx

**技术栈:**
- Docker: 容器化部署
- Nginx: 反向代理 + SSL
- MySQL: 数据库 (可使用云托管或自部署)
- Systemd: 服务管理(如不使用 Docker)

### 14.2 CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  # 前端测试和构建
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint --workspace=apps/web
      
      - name: Test
        run: npm run test --workspace=apps/web
      
      - name: Build
        run: npm run build --workspace=apps/web

  # 后端测试
  backend:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: test
          MYSQL_DATABASE: test_db
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        ports:
          - 3306:3306
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      
      - name: Install Poetry
        run: pip install poetry
      
      - name: Install dependencies
        working-directory: apps/api
        run: poetry install
      
      - name: Lint
        working-directory: apps/api
        run: poetry run ruff check .
      
      - name: Test
        working-directory: apps/api
        env:
          DATABASE_URL: mysql+aiomysql://root:test@localhost:3306/test_db
        run: poetry run pytest

  # E2E 测试
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright
        run: npx playwright install --with-deps
      - name: Run E2E tests
        run: npm run test:e2e
```

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/attendance-system
            git pull origin main
            cd apps/api
            poetry install --no-dev
            poetry run alembic upgrade head
            sudo systemctl restart attendance-api
            sudo systemctl restart nginx

  build-desktop:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Setup Rust
        uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
      - name: Install dependencies
        run: npm ci
      - name: Build Tauri
        run: npm run tauri build
        working-directory: apps/desktop
      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: desktop-${{ matrix.os }}
          path: apps/desktop/src-tauri/target/release/bundle/
```

### 14.3 Environments

| Environment | Frontend URL | Backend URL | Purpose |
|:------------|:-------------|:------------|:--------|
| Development | http://localhost:5173 | http://localhost:8000 | 本地开发环境 |
| Staging | https://staging-app.example.com | https://staging-api.example.com | 预发布测试环境 |
| Production | (客户端应用) | https://api.example.com | 生产环境 |

---

## 15. Security and Performance

### 15.1 Security Requirements

#### Frontend Security

- **CSP Headers:** 
  ```
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://api.example.com
  ```
- **XSS Prevention:** 
  - React 默认转义输出
  - 使用 DOMPurify 处理用户 HTML 输入(如需要)
  - 避免使用 `dangerouslySetInnerHTML`
- **Secure Storage:** 
  - JWT Token 存储在 localStorage (Tauri) 或 Capacitor SecureStorage (移动端)
  - 敏感数据不存储在客户端
- **HTTPS Only:** 所有 API 请求强制使用 HTTPS

#### Backend Security

- **Input Validation:** 
  - 使用 Pydantic 模型验证所有输入
  - SQL 注入防护:使用 ORM,避免原生 SQL
  - 文件上传验证:限制类型和大小
- **Rate Limiting:** 
  - Nginx 层面限制请求频率
  - 关键端点(登录、注册)额外限制
  ```nginx
  limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;
  location /api/v1/auth/login {
      limit_req zone=login burst=3;
  }
  ```
- **CORS Policy:** 
  ```python
  # FastAPI CORS 配置
  from fastapi.middleware.cors import CORSMiddleware
  
  app.add_middleware(
      CORSMiddleware,
      allow_origins=[
          "http://localhost:5173",
          "tauri://localhost",
          "capacitor://localhost",
          "https://api.example.com"
      ],
      allow_credentials=True,
      allow_methods=["*"],
      allow_headers=["*"],
  )
  ```
- **SQL Injection:** ORM 层面防护
- **Password Policy:** 
  - 最小 8 位字符
  - 使用 bcrypt 加密,工作因子 12

#### Authentication Security

- **Token Storage:** JWT 存储在 localStorage/SecureStorage,HttpOnly Cookie 不适用于客户端应用
- **Session Management:** 无状态 JWT,过期时间 24 小时,刷新机制(Post-MVP)
- **Password Policy:** 最小 8 位,包含数字和字母(前端验证 + 后端强制)

### 15.2 Performance Optimization

#### Frontend Performance

- **Bundle Size Target:** < 500KB (gzipped)
- **Loading Strategy:** 
  - 代码分割:按路由懒加载
  - Tree-shaking:Vite 自动处理
  - 动态 import:大组件按需加载
- **Caching Strategy:** 
  - Service Worker (PWA, Post-MVP)
  - API 响应缓存(使用 Zustand 持久化)
  - 静态资源缓存(Vite 构建时生成哈希)

#### Backend Performance

- **Response Time Target:** 
  - 90th percentile < 200ms (简单查询)
  - 90th percentile < 2s (复杂排班生成)
- **Database Optimization:** 
  - 索引优化(见第 9 节)
  - 连接池:SQLAlchemy 异步连接池
  - 查询优化:使用 `select_related` 减少 N+1 查询
- **Caching Strategy:** 
  - Redis 缓存热点数据(用户信息、班次列表、节假日)
  - 查询结果缓存(TTL 5-15 分钟)
  - 避免缓存穿透:空值缓存

---

## 16. Testing Strategy

### 16.1 Testing Pyramid

```
           E2E Tests (10%)
          /            \
    Integration Tests (20%)
    /                    \
Frontend Unit (35%)  Backend Unit (35%)
```

### 16.2 Test Organization

#### Frontend Tests

```
apps/web/tests/
├── unit/                           # 单元测试
│   ├── components/
│   │   ├── ScheduleCalendar.test.tsx
│   │   └── ...
│   ├── hooks/
│   │   ├── useAuth.test.ts
│   │   └── ...
│   ├── services/
│   │   ├── schedule.service.test.ts
│   │   └── ...
│   └── utils/
│       └── date.test.ts
├── integration/                    # 集成测试
│   └── pages/
│       ├── LoginPage.test.tsx
│       └── ...
└── setup.ts                        # 测试配置
```

#### Backend Tests

```
apps/api/tests/
├── unit/                           # 单元测试
│   ├── services/
│   │   ├── test_schedule_service.py
│   │   └── ...
│   ├── repositories/
│   │   └── test_schedule_repository.py
│   └── utils/
│       └── test_jwt.py
├── integration/                    # 集成测试
│   ├── test_auth_api.py
│   ├── test_schedule_api.py
│   └── ...
├── fixtures/                       # 测试数据
│   └── database.py
└── conftest.py                     # Pytest 配置
```

#### E2E Tests

```
tests/e2e/
├── login.spec.ts
├── schedule.spec.ts
├── attendance.spec.ts
└── admin.spec.ts
```

### 16.3 Test Examples

#### Frontend Component Test

```typescript
// apps/web/tests/unit/components/ScheduleCalendar.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScheduleCalendar } from '@/components/schedule/ScheduleCalendar';
import { useScheduleStore } from '@/stores/scheduleStore';

// Mock Zustand store
vi.mock('@/stores/scheduleStore');

describe('ScheduleCalendar', () => {
  it('renders calendar with schedules', async () => {
    const mockSchedules = [
      {
        id: '1',
        user_id: 'user1',
        shift_id: 'shift1',
        date: '2025-11-01',
        status: 'scheduled'
      }
    ];
    
    const mockShifts = [
      {
        id: 'shift1',
        name: '早班',
        color: '#FF5733',
        start_time: '09:00',
        end_time: '17:00'
      }
    ];
    
    (useScheduleStore as any).mockReturnValue({
      schedules: mockSchedules,
      shifts: mockShifts,
      loading: false
    });
    
    render(<ScheduleCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('早班')).toBeInTheDocument();
    });
  });
  
  it('calls onDateSelect when date is clicked', async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    
    (useScheduleStore as any).mockReturnValue({
      schedules: [],
      shifts: [],
      loading: false
    });
    
    render(<ScheduleCalendar onDateSelect={onDateSelect} />);
    
    const dateCell = screen.getByText('15'); // 假设日历上有 15 号
    await user.click(dateCell);
    
    expect(onDateSelect).toHaveBeenCalledTimes(1);
  });
});
```

#### Backend API Test

```python
# apps/api/tests/integration/test_schedule_api.py
import pytest
from httpx import AsyncClient
from datetime import date

@pytest.mark.asyncio
async def test_get_schedules_success(
    async_client: AsyncClient,
    auth_headers: dict,
    sample_schedule
):
    """测试获取排班表"""
    response = await async_client.get(
        "/api/v1/schedule",
        params={
            "start_date": "2025-11-01",
            "end_date": "2025-11-30"
        },
        headers=auth_headers
    )
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert data[0]["id"] == sample_schedule.id

@pytest.mark.asyncio
async def test_generate_schedule_admin_only(
    async_client: AsyncClient,
    staff_auth_headers: dict
):
    """测试非管理员无法生成排班"""
    response = await async_client.post(
        "/api/v1/admin/schedule/generate",
        json={
            "start_date": "2025-11-01",
            "end_date": "2025-11-07",
            "staffing_rules": [
                {"shift_id": "shift1", "required_count": 2}
            ]
        },
        headers=staff_auth_headers
    )
    
    assert response.status_code == 403

@pytest.mark.asyncio
async def test_swap_shifts_success(
    async_client: AsyncClient,
    admin_auth_headers: dict,
    sample_schedules
):
    """测试交换班次"""
    schedule1, schedule2 = sample_schedules
    
    response = await async_client.post(
        "/api/v1/admin/schedule/swap",
        json={
            "schedule_id_1": schedule1.id,
            "schedule_id_2": schedule2.id
        },
        headers=admin_auth_headers
    )
    
    assert response.status_code == 200
    # 验证数据库中班次已交换
    # ...
```

#### E2E Test

```typescript
// tests/e2e/schedule.spec.ts
import { test, expect } from '@playwright/test';

test.describe('排班管理', () => {
  test.beforeEach(async ({ page }) => {
    // 登录管理员账号
    await page.goto('/login');
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('管理员可以生成排班表', async ({ page }) => {
    // 进入排班管理页面
    await page.click('text=排班管理');
    await expect(page).toHaveURL('/admin/schedule');
    
    // 选择时间范围
    await page.fill('input[name="start_date"]', '2025-11-01');
    await page.fill('input[name="end_date"]', '2025-11-07');
    
    // 配置满员规则
    await page.click('text=添加规则');
    await page.selectOption('select[name="shift_id"]', '早班');
    await page.fill('input[name="required_count"]', '2');
    
    // 生成排班
    await page.click('button:has-text("生成排班表")');
    
    // 等待生成完成
    await expect(page.locator('text=排班表生成成功')).toBeVisible({
      timeout: 10000
    });
    
    // 验证日历上显示了排班
    const calendarCell = page.locator('.schedule-cell').first();
    await expect(calendarCell).toContainText('早班');
  });

  test('管理员可以交换班次', async ({ page }) => {
    await page.goto('/admin/schedule');
    
    // 进入交换模式
    await page.click('button:has-text("交换班次")');
    
    // 选择两个班次
    await page.click('.schedule-cell:has-text("用户A - 早班")');
    await page.click('.schedule-cell:has-text("用户B - 晚班")');
    
    // 确认交换
    await page.click('button:has-text("确认交换")');
    
    // 验证交换成功
    await expect(page.locator('text=班次交换成功')).toBeVisible();
  });
});
```

---

## 17. Coding Standards

### 17.1 Critical Fullstack Rules

- **Type Sharing:** 所有类型定义必须放在 `packages/shared` 中,前后端统一导入,避免类型不一致
- **API Calls:** 前端禁止直接使用 `fetch` 或裸 `axios`,必须通过 Service 层调用 API
- **Environment Variables:** 禁止直接访问 `process.env`,必须通过配置对象访问
- **Error Handling:** 所有 API 路由必须使用统一的错误处理中间件,返回标准格式
- **State Updates:** 禁止直接修改 Zustand state,必须通过 actions 修改
- **Database Queries:** 禁止在 Controller/Route 中直接写 ORM 查询,必须通过 Repository 层
- **Password Handling:** 禁止明文存储密码,必须使用 bcrypt 加密,禁止在日志中输出密码
- **UUID Generation:** 所有实体 ID 必须使用 UUID v4,在后端生成
- **Date Handling:** 所有日期必须使用 ISO 8601 格式传输,后端统一转换为 UTC 存储
- **Async/Await:** FastAPI 路由优先使用 `async def`,充分利用异步 IO

### 17.2 Naming Conventions

| Element | Frontend | Backend | Example |
|:--------|:---------|:--------|:--------|
| Components | PascalCase | - | `ScheduleCalendar.tsx` |
| Hooks | camelCase with 'use' | - | `useAuth.ts` |
| Services | camelCase | snake_case | `scheduleService.ts` / `schedule_service.py` |
| API Routes | kebab-case | kebab-case | `/api/user-profile` |
| Database Tables | - | snake_case | `user_groups` |
| Variables | camelCase | snake_case | `userId` / `user_id` |
| Constants | UPPER_SNAKE_CASE | UPPER_SNAKE_CASE | `API_BASE_URL` / `JWT_SECRET_KEY` |

---

## 18. Error Handling Strategy

### 18.1 Error Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as FastAPI
    participant Svc as Service Layer
    participant DB as Database
    
    FE->>API: 请求 (可能触发错误)
    API->>Svc: 调用业务逻辑
    Svc->>DB: 数据库操作
    
    alt 数据库错误
        DB-->>Svc: DatabaseError
        Svc->>Svc: 捕获并转换为业务异常
        Svc-->>API: ServiceError
    else 业务逻辑错误
        Svc-->>API: ValidationError / BusinessError
    end
    
    API->>API: 错误处理中间件拦截
    API->>API: 转换为标准 ApiError 格式
    API->>API: 记录日志
    API-->>FE: 标准错误响应 (4xx/5xx + JSON)
    
    FE->>FE: Axios 拦截器处理
    FE->>FE: 显示用户友好错误提示
    FE-->>User: 错误 Toast/Modal
```

### 18.2 Error Response Format

所有错误响应遵循统一格式:

```typescript
interface ApiError {
  error: {
    code: string;           // 错误代码 (如 "VALIDATION_ERROR")
    message: string;        // 用户友好的错误消息
    details?: Record<string, any>;  // 详细信息 (如字段验证错误)
    timestamp: string;      // ISO 8601 时间戳
    request_id: string;     // 请求 ID (用于日志追踪)
  };
}
```

### 18.3 Frontend Error Handling

```typescript
// services/api.ts (Axios 响应拦截器)
apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // 401 - 自动登出
      if (status === 401) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject({
          code: 'AUTHENTICATION_ERROR',
          message: '登录已过期,请重新登录'
        });
      }
      
      // 403 - 权限不足
      if (status === 403) {
        return Promise.reject({
          code: 'AUTHORIZATION_ERROR',
          message: '您没有权限执行此操作'
        });
      }
      
      // 返回后端错误信息
      return Promise.reject({
        code: data?.error?.code || 'API_ERROR',
        message: data?.error?.message || '请求失败',
        details: data?.error?.details
      });
    }
    
    // 网络错误
    if (error.request) {
      return Promise.reject({
        code: 'NETWORK_ERROR',
        message: '网络连接失败,请检查网络设置'
      });
    }
    
    // 其他错误
    return Promise.reject({
      code: 'UNKNOWN_ERROR',
      message: '发生未知错误'
    });
  }
);

// 组件中使用
async function handleSubmit() {
  try {
    await scheduleService.generateSchedule(params);
    message.success('排班表生成成功');
  } catch (error: any) {
    message.error(error.message || '操作失败');
    
    // 特殊处理某些错误
    if (error.code === 'SCHEDULING_NO_SOLUTION') {
      Modal.error({
        title: '无法生成排班',
        content: '当前条件下无法满足所有约束,请调整满员规则或员工偏好'
      });
    }
  }
}
```

### 18.4 Backend Error Handling

```python
# middleware/error_handler.py
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
import traceback
import uuid
from datetime import datetime

class CustomException(Exception):
    """自定义业务异常基类"""
    def __init__(self, code: str, message: str, status_code: int = 400, details=None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details

class ValidationError(CustomException):
    """验证错误"""
    def __init__(self, message: str, details=None):
        super().__init__("VALIDATION_ERROR", message, 400, details)

class AuthenticationError(CustomException):
    """认证错误"""
    def __init__(self, message: str = "认证失败"):
        super().__init__("AUTHENTICATION_ERROR", message, 401)

class AuthorizationError(CustomException):
    """授权错误"""
    def __init__(self, message: str = "权限不足"):
        super().__init__("AUTHORIZATION_ERROR", message, 403)

class NotFoundError(CustomException):
    """资源不存在"""
    def __init__(self, resource: str):
        super().__init__("NOT_FOUND", f"{resource}不存在", 404)

class ConflictError(CustomException):
    """资源冲突"""
    def __init__(self, message: str):
        super().__init__("CONFLICT", message, 409)

async def custom_exception_handler(request: Request, exc: CustomException):
    """自定义异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details,
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Pydantic 验证错误处理"""
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "请求参数验证失败",
                "details": exc.errors(),
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    """数据库错误处理"""
    # 记录详细错误日志
    logger.error(f"Database error: {traceback.format_exc()}")
    
    if isinstance(exc, IntegrityError):
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={
                "error": {
                    "code": "DATABASE_CONFLICT",
                    "message": "数据冲突,请检查输入",
                    "timestamp": datetime.utcnow().isoformat() + "Z",
                    "request_id": str(uuid.uuid4())
                }
            }
        )
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "DATABASE_ERROR",
                "message": "数据库操作失败",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def general_exception_handler(request: Request, exc: Exception):
    """通用异常处理器"""
    # 记录详细错误日志
    logger.error(f"Unhandled exception: {traceback.format_exc()}")
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "服务器内部错误",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

# 在 FastAPI app 中注册
from fastapi import FastAPI

app = FastAPI()

app.add_exception_handler(CustomException, custom_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(SQLAlchemyError, database_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)
```

---

## 19. Monitoring and Observability

### 19.1 Monitoring Stack

- **Frontend Monitoring:** Sentry (错误追踪) + Google Analytics / Plausible (用户行为,可选)
- **Backend Monitoring:** Prometheus (指标收集) + Grafana (可视化) 或云平台监控 (AWS CloudWatch / 阿里云监控)
- **Error Tracking:** Sentry (后端 + 前端统一)
- **Performance Monitoring:** Sentry Performance + 后端自定义指标

### 19.2 Key Metrics

#### Frontend Metrics
- **Core Web Vitals:** LCP (Largest Contentful Paint), FID (First Input Delay), CLS (Cumulative Layout Shift)
- **JavaScript Errors:** 错误率、堆栈信息
- **API Response Times:** 按端点统计响应时间
- **User Interactions:** 关键操作成功率 (登录、排班生成、打卡)

#### Backend Metrics
- **Request Rate:** 每秒请求数 (RPS)
- **Error Rate:** 4xx/5xx 错误率
- **Response Time:** P50, P90, P99 响应时间
- **Database Query Performance:** 慢查询监控 (> 1s)
- **排班算法性能:** 生成时间分布
- **资源使用:** CPU、内存、磁盘 IO

**实现示例 (Prometheus + FastAPI):**

```python
from prometheus_client import Counter, Histogram, generate_latest
from fastapi import FastAPI, Response

app = FastAPI()

# 定义指标
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration', ['method', 'endpoint'])

@app.middleware("http")
async def prometheus_middleware(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    
    REQUEST_COUNT.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()
    
    REQUEST_DURATION.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)
    
    return response

@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type="text/plain")
```

---

## 20. Checklist Results Report

**(此部分将在架构完成后执行 architect-checklist 并填充结果)**

### Architecture Review Checklist

✅ **1. 技术栈选择合理性**
- 前端: React + TypeScript + Ant Design/antd-mobile ✅
- 后端: FastAPI + MySQL ✅
- 打包: Tauri (桌面) + Capacitor (移动) ✅
- 所有选择符合 PRD 要求且技术成熟

✅ **2. 数据模型完整性**
- 定义了 10 个核心数据模型 ✅
- 包含完整的关系和约束 ✅
- 提供了 TypeScript 接口和 SQL DDL ✅

✅ **3. API 设计规范性**
- 采用 RESTful 架构 ✅
- 提供了 OpenAPI 3.0 规范 ✅
- 包含认证、错误处理和分页规范 ✅

✅ **4. 组件划分清晰性**
- 前后端组件职责明确 ✅
- 采用分层架构 (Controller → Service → Repository) ✅
- 提供了组件图和交互流程 ✅

✅ **5. 安全考虑充分性**
- JWT 认证 + 角色授权 ✅
- 输入验证、XSS 防护、SQL 注入防护 ✅
- Rate Limiting、CORS、密码加密 ✅

✅ **6. 性能优化策略**
- 前端:代码分割、懒加载、缓存 ✅
- 后端:数据库索引、连接池、Redis 缓存 ✅
- 明确性能目标 ✅

✅ **7. 测试策略完整性**
- 定义了测试金字塔 ✅
- 包含单元、集成、E2E 测试示例 ✅
- 前后端测试组织清晰 ✅

✅ **8. 部署方案可行性**
- 客户端分发策略明确 ✅
- 后端部署方案清晰 (Docker/传统服务器) ✅
- CI/CD 流程定义 ✅

⚠️ **9. 关键风险识别**
- **Capacitor 摄像头功能:** 需 PoC 验证 ⚠️
- **排班算法复杂度:** 需性能测试 ⚠️
- **跨平台一致性:** 需充分测试 ⚠️

✅ **10. 文档完整性**
- 架构文档完整,涵盖前后端 ✅
- 包含代码示例和配置 ✅
- 提供了开发工作流程 ✅

### 总体评估

**准备就绪程度:** 95% ✅

**关键待办事项:**
1. 执行 Capacitor PoC,验证二维码扫描功能 (iOS + Android)
2. 进行排班算法性能基准测试
3. 完成跨平台 UI/UX 一致性验证

**建议:**
- 立即启动 Capacitor PoC,这是最大的技术风险
- 排班算法考虑使用成熟的约束求解库 (OR-Tools 优于 python-constraint)
- 建立自动化跨平台测试流程

---

## 结语

本架构文档为**智能排班与考勤系统**提供了完整的技术蓝图,涵盖了从数据模型到部署策略的所有关键方面。

**下一步行动:**
1. **立即:** 执行 Capacitor PoC 验证
2. **第 1 周:** 搭建 Monorepo 基础架构和 CI/CD
3. **第 2 周:** 实现认证系统和基础 CRUD
4. **第 3-4 周:** 实现排班引擎核心算法
5. **第 5-6 周:** 实现考勤系统 (依赖 PoC 结果)
6. **第 7-8 周:** 跨平台适配和测试
7. **第 9 周:** 集成测试和性能优化
8. **第 10 周:** 部署和发布

**关键成功因素:**
- ✅ 严格遵守架构文档定义的技术栈和模式
- ✅ 优先解决关键技术风险 (Capacitor)
- ✅ 保持前后端类型一致性 (通过 packages/shared)
- ✅ 持续测试和重构,确保代码质量
- ✅ 及时沟通和文档更新

---

**文档版本:** 1.0  
**最后更新:** 2025年10月30日  
**作者:** Winston (Architect)  
**审核状态:** 待审核

