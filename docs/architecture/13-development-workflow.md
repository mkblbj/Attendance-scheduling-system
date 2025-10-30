# 13. Development Workflow

## 13.1 Prerequisites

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

## 13.2 Initial Setup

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

## 13.3 Development Commands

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

## 13.4 Environment Configuration

### Frontend Environment Variables (apps/web/.env.local)

```bash
# API 基础 URL
VITE_API_BASE_URL=http://localhost:8000/api/v1

# 应用环境
VITE_APP_ENV=development

# 其他配置
VITE_APP_NAME=智能排班与考勤系统
```

### Backend Environment Variables (apps/api/.env)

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
