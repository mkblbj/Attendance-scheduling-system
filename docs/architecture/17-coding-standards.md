# 17. Coding Standards

## 17.1 Critical Fullstack Rules

- **Type Sharing:** 所有类型定义必须放在 `packages/shared` 中,前后端统一导入,避免类型不一致
- **API Calls:** 前端禁止直接使用 `fetch` 或裸 `axios`,必须通过 Service 层调用 API
- **Environment Variables:** 禁止直接访问 `process.env`,必须通过配置对象访问
- **Error Handling:** 所有 API 路由必须使用统一的错误处理中间件,返回标准格式
- **State Updates:** 禁止直接修改 Zustand state,必须通过 actions 修改
- **Database Queries:** 禁止在 Controller/Route 中直接写 ORM 查询,必须通过 Repository 层
- **Password Handling:** 禁止明文存储密码,必须使用 bcrypt 加密,禁止在日志中输出密码
- **UUID Generation:** 所有实体 ID 必须使用 UUID v4,在后端生成
- **Date Handling:** 所有日期必须使用 ISO 8601 格式传输,后端统一转换为 UTC 存储
- **Async/Await:** FastAPI 路由优先使用 `async def`,充分利用异步 IO

## 17.2 Naming Conventions

| Element | Frontend | Backend | Example |
|:--------|:---------|:--------|:--------|
| Components | PascalCase | - | `ScheduleCalendar.tsx` |
| Hooks | camelCase with 'use' | - | `useAuth.ts` |
| Services | camelCase | snake_case | `scheduleService.ts` / `schedule_service.py` |
| API Routes | kebab-case | kebab-case | `/api/user-profile` |
| Database Tables | - | snake_case | `user_groups` |
| Variables | camelCase | snake_case | `userId` / `user_id` |
| Constants | UPPER_SNAKE_CASE | UPPER_SNAKE_CASE | `API_BASE_URL` / `JWT_SECRET_KEY` |

---
