# 3. Tech Stack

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
| **Internationalization (Frontend)** | i18next + react-i18next | 23.7+ / 14.0+ | 前端国际化 | 功能强大,支持中日英三语,使用中文作为翻译键 |
| **Internationalization (Backend)** | 自定义翻译模块 | - | 后端国际化 | 纯 Python 实现,基于 JSON 翻译文件,支持中日英三语 |
| **Date/Time Handling** | date-fns | 3.0+ (前端)<br/>python-dateutil | 2.8+ (后端) | 日期时间处理 | 轻量级,Tree-shakable,时区支持良好 |
| **QR Code Generation** | qrcode (Python) | 7.4+ | 二维码生成 | 简单易用,生成静态二维码图片 |
| **QR Code Scanning** | @capacitor/barcode-scanner | 2.0+ | 二维码扫描 | Capacitor 插件,支持 iOS/Android 摄像头扫描 |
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
