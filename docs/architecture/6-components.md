# 6. Components

系统分为多个逻辑组件,清晰划分职责和边界:

## 6.1 Frontend App (前端应用)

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

## 6.2 Tauri Desktop Wrapper (桌面端打包层)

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

## 6.3 Capacitor Mobile Wrapper (移动端打包层)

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

## 6.4 API Gateway / Reverse Proxy (API 网关)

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

## 6.5 FastAPI Backend (后端 API 服务)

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

## 6.6 Scheduling Engine (排班引擎)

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

## 6.7 Database Layer (数据持久层)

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

## 6.8 Redis Cache Layer (缓存层 - 可选)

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

## 6.9 File Storage (文件存储)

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

## 6.10 Component Diagram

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
