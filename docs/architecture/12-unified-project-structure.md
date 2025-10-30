# 12. Unified Project Structure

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
