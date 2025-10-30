# 15. Security and Performance

## 15.1 Security Requirements

### Frontend Security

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

### Backend Security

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

### Authentication Security

- **Token Storage:** JWT 存储在 localStorage/SecureStorage,HttpOnly Cookie 不适用于客户端应用
- **Session Management:** 无状态 JWT,过期时间 24 小时,刷新机制(Post-MVP)
- **Password Policy:** 最小 8 位,包含数字和字母(前端验证 + 后端强制)

## 15.2 Performance Optimization

### Frontend Performance

- **Bundle Size Target:** < 500KB (gzipped)
- **Loading Strategy:** 
  - 代码分割:按路由懒加载
  - Tree-shaking:Vite 自动处理
  - 动态 import:大组件按需加载
- **Caching Strategy:** 
  - Service Worker (PWA, Post-MVP)
  - API 响应缓存(使用 Zustand 持久化)
  - 静态资源缓存(Vite 构建时生成哈希)

### Backend Performance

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
