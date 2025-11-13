# 智能排班与考勤系统 (Attendance Scheduling System)

这是一个基于 Monorepo 架构的智能排班与考勤管理系统,支持 Web、桌面端(Windows/Mac)和移动端(Android/iOS)。

## 技术栈

### 前端
- **框架**: React 18.2+ with TypeScript 5.3+
- **构建工具**: Vite 5.0+
- **UI 库**: Ant Design 5.20+ (桌面端), antd-mobile 5.40+ (移动端)
- **路由**: React Router 6.20+
- **状态管理**: Zustand 4.4+

### 后端
- **框架**: FastAPI 0.104+ with Python 3.11+
- **服务器**: uvicorn 0.24+
- **数据库**: PostgreSQL (with SQLAlchemy ORM)
- **缓存**: Redis
- **任务队列**: Celery

### 桌面端
- **框架**: Tauri 2.0+
- **平台**: Windows, macOS

### 移动端
- **框架**: Capacitor 7.0+ (最新稳定版)
- **平台**: Android, iOS

### Monorepo 工具
- **工具**: Turborepo 1.11+
- **包管理器**: npm 10+

## 项目结构

```
attendance-scheduling-system/
├── apps/
│   ├── web/          # React 前端应用
│   ├── api/          # FastAPI 后端应用
│   ├── desktop/      # Tauri 桌面端
│   └── mobile/       # Capacitor 移动端
├── packages/
│   ├── shared/       # 共享类型和工具
│   └── config/       # 共享配置(ESLint, Prettier, TypeScript)
├── docs/             # 文档
├── package.json      # 根 package.json
└── turbo.json        # Turborepo 配置
```

## 开发环境要求

### 通用要求
- Node.js >= 20.0.0
- npm >= 10.0.0

### 后端开发
- Python >= 3.11
- Poetry >= 1.7.0

### 桌面端开发
- Rust (通过 rustup 安装)
- Windows: Visual Studio Build Tools
- macOS: Xcode Command Line Tools

### 移动端开发
- Android: Android Studio, Android SDK (API 33+)
- iOS: Xcode 14+ (仅 macOS)

## 快速开始

### 1. 克隆仓库并安装依赖

```bash
git clone <repository-url>
cd attendance-scheduling-system
npm install
```

### 2. 配置环境变量

```bash
# 根目录
cp .env.example .env

# 前端
cp apps/web/.env.example apps/web/.env.local

# 后端
cp apps/api/.env.example apps/api/.env
```

### 3. 安装后端依赖

```bash
cd apps/api
poetry install
cd ../..
```

### 4. 启动开发服务器

```bash
# 启动后端
npm run start:api

# 启动前端 (新终端)
npm run start:web
```

### 5. 访问应用

- **前端**: http://localhost:5173
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

## 可用脚本

### 根目录脚本

```bash
npm run dev          # 启动所有应用的开发模式
npm run build        # 构建所有应用
npm run lint         # 检查代码规范
npm run format       # 格式化代码
npm run test         # 运行所有测试

# 后端
npm run start:api    # 启动后端开发服务器

# 前端
npm run start:web    # 启动前端开发服务器

# 桌面端
npm run dev:desktop  # 启动 Tauri 桌面应用开发模式
npm run build:desktop # 构建 Tauri 桌面应用

# 移动端
npm run build:mobile:prepare  # 构建前端并同步到 Capacitor
npm run sync:mobile          # 同步前端资源到 Capacitor
npm run open:android         # 在 Android Studio 中打开项目
npm run open:ios             # 在 Xcode 中打开项目 (仅 macOS)
```

## 代码规范

### 前端
- **命名**: 组件使用 PascalCase, 服务使用 camelCase
- **Linting**: ESLint 8.55+
- **Formatting**: Prettier 3.1+

### 后端
- **命名**: snake_case
- **Linting**: Ruff 0.1+
- **Formatting**: Black 23.12+

## 测试

```bash
# 运行所有测试
npm run test

# 前端测试
npm run test --workspace=apps/web

# 后端测试
cd apps/api && poetry run pytest
```

## 构建

```bash
# 构建所有应用
npm run build

# 构建特定应用
npm run build --workspace=apps/web
```

## Capacitor 插件

本项目使用 Capacitor 官方插件,详见:
- [Capacitor 插件使用指南](CAPACITOR_PLUGINS.md)
- [官方插件文档](https://capacitorjs.com/docs/plugins)

已集成的官方插件:
- 📸 [@capacitor/barcode-scanner](https://capacitorjs.com/docs/apis/barcode-scanner) - 条码扫描
- 📷 [@capacitor/camera](https://capacitorjs.com/docs/apis/camera) - 相机
- 📍 [@capacitor/geolocation](https://capacitorjs.com/docs/apis/geolocation) - 定位
- 🔔 [@capacitor/local-notifications](https://capacitorjs.com/docs/apis/local-notifications) - 本地通知
- 🌐 [@capacitor/network](https://capacitorjs.com/docs/apis/network) - 网络状态
- 📱 [@capacitor/app](https://capacitorjs.com/docs/apis/app) - 应用生命周期
- 📳 [@capacitor/haptics](https://capacitorjs.com/docs/apis/haptics) - 触觉反馈
- 🎨 [@capacitor/status-bar](https://capacitorjs.com/docs/apis/status-bar) - 状态栏

## 文档

更多详细文档请参考 `docs/` 目录:
- [架构文档](docs/architecture/index.md)
- [产品需求文档](docs/prd/index.md)
- [API 规范](docs/architecture/5-api-specification.md)

## 许可证

MIT

