# 快速开始指南

这是一个快速上手指南,帮助你快速运行智能排班与考勤系统。

## 前置要求

### 必需
- Node.js >= 20.0.0
- npm >= 10.0.0

### 可选 (根据需要)
- **后端开发**: Python 3.11+, Poetry 1.7+
- **桌面端**: Rust, Visual Studio Build Tools (Windows) 或 Xcode (macOS)
- **移动端**: Android Studio (Android), Xcode (iOS, macOS only)

## 1️⃣ 克隆并安装

```bash
# 克隆仓库
git clone <repository-url>
cd attendance-scheduling-system

# 安装前端依赖
npm install
```

## 2️⃣ 启动前端 (Web)

```bash
# 启动前端开发服务器
npm run start:web
```

访问 http://localhost:5173 即可看到欢迎页面!

## 3️⃣ 启动后端 (可选)

如果你需要后端 API:

```bash
# 进入后端目录
cd apps/api

# 安装 Poetry (如果未安装)
# macOS/Linux:
curl -sSL https://install.python-poetry.org | python3 -
# Windows: 访问 https://python-poetry.org/docs/#installation

# 安装依赖
poetry install

# 启动后端
poetry run uvicorn src.main:app --reload
```

访问:
- API: http://localhost:8000
- 文档: http://localhost:8000/docs
- 健康检查: http://localhost:8000/health

## 4️⃣ 桌面应用 (可选)

如果你想运行桌面应用:

```bash
# 安装 Rust (如果未安装)
# 访问: https://rustup.rs/

# 启动桌面应用
npm run dev:desktop
```

## 5️⃣ 移动应用 (可选)

如果你想运行移动应用:

```bash
# 1. 构建前端
npm run build --workspace=apps/web

# 2. 同步到 Capacitor
npm run sync:mobile

# 3. 打开 Android Studio 或 Xcode
npm run open:android  # Android
npm run open:ios      # iOS (仅 macOS)
```

## 常用命令

### 开发
```bash
npm run start:web       # 启动前端
npm run start:api       # 启动后端
npm run dev:desktop     # 启动桌面应用
```

### 构建
```bash
npm run build           # 构建所有应用
npm run build:desktop   # 构建桌面应用
```

### 代码质量
```bash
npm run lint            # 检查代码
npm run format          # 格式化代码
npm run test            # 运行测试
```

## 项目结构

```
attendance-scheduling-system/
├── apps/
│   ├── web/         # 前端 (React + Vite)
│   ├── api/         # 后端 (FastAPI)
│   ├── desktop/     # 桌面端 (Tauri)
│   └── mobile/      # 移动端 (Capacitor)
└── packages/
    ├── shared/      # 共享类型
    └── config/      # 共享配置
```

## 遇到问题?

- 查看 [README.md](README.md) 获取详细文档
- 查看 [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) 了解实施细节
- 查看 `docs/` 目录获取完整架构文档

## 下一步

- 阅读 [架构文档](docs/architecture/index.md)
- 查看 [API 规范](docs/architecture/5-api-specification.md)
- 探索 [产品需求](docs/prd/index.md)

开始构建吧! 🚀

