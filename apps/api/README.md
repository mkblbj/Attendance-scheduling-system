# Attendance API

FastAPI backend for Attendance Scheduling System.

## Setup

### 1. Install Dependencies

```bash
poetry install --no-root
```

### 2. Configure Database

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Update the database connection string:
```bash
DATABASE_URL=mysql+aiomysql://attendance_user:password@localhost:3306/attendance_db
```

### 3. Create Database

```sql
-- 创建数据库
CREATE DATABASE attendance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'attendance_user'@'localhost' IDENTIFIED BY 'your_password';

-- 授权
GRANT ALL PRIVILEGES ON attendance_db.* TO 'attendance_user'@'localhost';
FLUSH PRIVILEGES;
```

### 4. Run Migrations

```bash
# 应用所有迁移
poetry run alembic upgrade head

# 查看当前版本
poetry run alembic current

# 查看迁移历史
poetry run alembic history
```

## Development

```bash
poetry run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

API 文档: http://localhost:8000/docs

## Database Migrations

### Create a New Migration

```bash
# 自动检测模型变化
poetry run alembic revision --autogenerate -m "Add user table"

# 手动创建空迁移
poetry run alembic revision -m "Description"
```

### Apply Migrations

```bash
# 升级到最新版本
poetry run alembic upgrade head

# 升级到指定版本
poetry run alembic upgrade <revision>

# 回滚一个版本
poetry run alembic downgrade -1
```

### Migration Workflow

1. 修改或创建模型文件 (`src/models/`)
2. 创建迁移: `alembic revision --autogenerate -m "Description"`
3. 检查生成的迁移文件 (`alembic/versions/`)
4. 应用迁移: `alembic upgrade head`

## Testing

```bash
# 运行所有测试
poetry run pytest

# 运行特定测试文件
poetry run pytest tests/test_database.py

# 显示详细输出
poetry run pytest -v

# 显示覆盖率
poetry run pytest --cov=src
```

## Code Quality

```bash
# Format code
poetry run black .

# Lint code
poetry run ruff check .

# Fix linting issues
poetry run ruff check --fix .
```

## Health Checks

- Basic health: http://localhost:8000/health
- Database health: http://localhost:8000/health/db

## Project Structure

```
apps/api/
├── alembic/              # 数据库迁移文件
│   ├── versions/         # 迁移脚本
│   └── env.py            # Alembic 配置
├── src/
│   ├── config/           # 配置模块
│   │   ├── settings.py   # 应用配置
│   │   └── database.py   # 数据库配置
│   ├── models/           # 数据库模型
│   │   └── base.py       # Base 和 Mixins
│   ├── routes/           # API 路由
│   ├── services/         # 业务逻辑
│   ├── middleware/       # 中间件
│   ├── utils/            # 工具函数
│   └── main.py           # FastAPI 应用入口
├── tests/                # 测试文件
├── pyproject.toml        # Poetry 依赖配置
└── alembic.ini           # Alembic 配置文件
```

