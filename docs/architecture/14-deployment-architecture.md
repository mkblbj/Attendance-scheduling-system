# 14. Deployment Architecture

## 14.1 Deployment Strategy

### Frontend Deployment (客户端分发)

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

### Backend Deployment (服务器部署)

**后端平台:** 云 VPS 或内部服务器 (推荐 Ubuntu Server 22.04 LTS)

**部署方法:** Docker Compose + Nginx

**技术栈:**
- Docker: 容器化部署
- Nginx: 反向代理 + SSL
- MySQL: 数据库 (可使用云托管或自部署)
- Systemd: 服务管理(如不使用 Docker)

## 14.2 CI/CD Pipeline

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

## 14.3 Environments

| Environment | Frontend URL | Backend URL | Purpose |
|:------------|:-------------|:------------|:--------|
| Development | http://localhost:5173 | http://localhost:8000 | 本地开发环境 |
| Staging | https://staging-app.example.com | https://staging-api.example.com | 预发布测试环境 |
| Production | (客户端应用) | https://api.example.com | 生产环境 |

---
