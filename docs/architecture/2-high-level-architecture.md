# 2. High Level Architecture

## 2.1 Technical Summary

本系统采用**现代 Monorepo 全栈架构**,包含跨平台客户端和统一后端服务。前端使用 React + TypeScript 构建,通过 Tauri (桌面端) 和 Capacitor (移动端) 打包为原生应用,支持 Windows、macOS、iOS 和 Android 四个平台。后端采用 FastAPI 构建 RESTful API 服务,使用 MySQL 作为主数据库。系统核心包括智能排班引擎(基于约束求解)、二维码考勤系统和工时分析模块。部署采用传统服务器架构,前端应用作为独立客户端分发,后端部署为单一服务。此架构设计优先考虑开发效率、类型安全和跨平台一致性,同时为未来扩展预留空间。

## 2.2 Platform and Infrastructure Choice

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

## 2.3 Repository Structure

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

## 2.4 High Level Architecture Diagram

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

## 2.5 Architectural Patterns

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
