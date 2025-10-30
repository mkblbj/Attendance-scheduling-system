# 5. API Specification

系统采用 **RESTful API** 架构风格。以下是 OpenAPI 3.0 规范(核心端点):

```yaml
openapi: 3.0.0
info:
  title: 智能排班与考勤系统 API
  version: 1.0.0
  description: 提供用户管理、排班、考勤和报告功能的 REST API
servers:
  - url: https://api.scheduling.example.com/api/v1
    description: 生产环境
  - url: http://localhost:8000/api/v1
    description: 本地开发环境

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  
  schemas:
    Error:
      type: object
      required:
        - error
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: object
            timestamp:
              type: string
              format: date-time
            request_id:
              type: string
    
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        username:
          type: string
        email:
          type: string
          format: email
        role:
          type: string
          enum: [admin, staff]
        full_name:
          type: string
        phone:
          type: string
        is_active:
          type: boolean
        created_at:
          type: string
          format: date-time
        updated_at:
          type: string
          format: date-time

security:
  - bearerAuth: []

paths:
  /auth/register:
    post:
      summary: 用户注册
      tags: [Authentication]
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, email, password, full_name]
              properties:
                username:
                  type: string
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
                full_name:
                  type: string
                phone:
                  type: string
      responses:
        '201':
          description: 注册成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  user:
                    $ref: '#/components/schemas/User'
                  access_token:
                    type: string
        '400':
          description: 请求参数错误
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

  /auth/login:
    post:
      summary: 用户登录
      tags: [Authentication]
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, password]
              properties:
                username:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: 登录成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  user:
                    $ref: '#/components/schemas/User'
                  access_token:
                    type: string
                  token_type:
                    type: string
                    example: bearer
        '401':
          description: 认证失败
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

  /users:
    get:
      summary: 获取用户列表
      tags: [Users]
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
        - name: role
          in: query
          schema:
            type: string
            enum: [admin, staff]
        - name: search
          in: query
          schema:
            type: string
      responses:
        '200':
          description: 成功获取用户列表
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
                  total:
                    type: integer
                  page:
                    type: integer
                  limit:
                    type: integer

  /users/{user_id}:
    get:
      summary: 获取单个用户信息
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: 成功获取用户信息
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: 用户不存在
    
    put:
      summary: 更新用户信息
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                full_name:
                  type: string
                phone:
                  type: string
                is_active:
                  type: boolean
      responses:
        '200':
          description: 更新成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
    
    delete:
      summary: 删除用户
      tags: [Users]
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '204':
          description: 删除成功

  /groups:
    get:
      summary: 获取分组列表
      tags: [Groups]
      responses:
        '200':
          description: 成功获取分组列表
    
    post:
      summary: 创建分组
      tags: [Groups]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name:
                  type: string
                description:
                  type: string
                member_ids:
                  type: array
                  items:
                    type: string
                    format: uuid
      responses:
        '201':
          description: 创建成功

  /shifts:
    get:
      summary: 获取班次列表
      tags: [Shifts]
      responses:
        '200':
          description: 成功获取班次列表
    
    post:
      summary: 创建班次
      tags: [Shifts]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name, start_time, end_time, color]
              properties:
                name:
                  type: string
                start_time:
                  type: string
                  pattern: '^\d{2}:\d{2}$'
                end_time:
                  type: string
                  pattern: '^\d{2}:\d{2}$'
                color:
                  type: string
                  pattern: '^#[0-9A-Fa-f]{6}$'
                description:
                  type: string
      responses:
        '201':
          description: 创建成功

  /preferences:
    get:
      summary: 获取当前用户的偏好
      tags: [Preferences]
      parameters:
        - name: start_date
          in: query
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: 成功获取偏好列表
    
    post:
      summary: 提交偏好
      tags: [Preferences]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [preferences]
              properties:
                preferences:
                  type: array
                  items:
                    type: object
                    required: [date, preference_type]
                    properties:
                      date:
                        type: string
                        format: date
                      shift_id:
                        type: string
                        format: uuid
                      time_start:
                        type: string
                      time_end:
                        type: string
                      preference_type:
                        type: string
                        enum: [preferred, not_available]
      responses:
        '201':
          description: 提交成功

  /admin/schedule/generate:
    post:
      summary: 生成排班表
      tags: [Schedule]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [start_date, end_date, staffing_rules]
              properties:
                start_date:
                  type: string
                  format: date
                end_date:
                  type: string
                  format: date
                group_ids:
                  type: array
                  items:
                    type: string
                    format: uuid
                staffing_rules:
                  type: array
                  items:
                    type: object
                    required: [shift_id, required_count]
                    properties:
                      shift_id:
                        type: string
                        format: uuid
                      required_count:
                        type: integer
                      date:
                        type: string
                        format: date
      responses:
        '201':
          description: 排班生成成功
        '202':
          description: 排班生成中(异步处理)

  /schedule:
    get:
      summary: 获取排班表
      tags: [Schedule]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
        - name: group_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取排班表

  /admin/schedule/swap:
    post:
      summary: 交换班次
      tags: [Schedule]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [schedule_id_1, schedule_id_2]
              properties:
                schedule_id_1:
                  type: string
                  format: uuid
                schedule_id_2:
                  type: string
                  format: uuid
      responses:
        '200':
          description: 交换成功
        '400':
          description: 交换验证失败

  /attendance/checkpoints:
    get:
      summary: 获取考勤点列表
      tags: [Attendance]
      responses:
        '200':
          description: 成功获取考勤点列表
    
    post:
      summary: 创建考勤点(管理员)
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name:
                  type: string
                location:
                  type: string
      responses:
        '201':
          description: 创建成功

  /attendance/clock:
    post:
      summary: 打卡
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [checkpoint_id, qr_code_data, event_type]
              properties:
                checkpoint_id:
                  type: string
                  format: uuid
                qr_code_data:
                  type: string
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
      responses:
        '201':
          description: 打卡成功
        '400':
          description: 打卡失败(重复打卡/无效二维码)

  /admin/attendance/events:
    post:
      summary: 手动添加考勤事件
      tags: [Attendance]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [user_id, checkpoint_id, event_type, timestamp]
              properties:
                user_id:
                  type: string
                  format: uuid
                checkpoint_id:
                  type: string
                  format: uuid
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
                timestamp:
                  type: string
                  format: date-time
      responses:
        '201':
          description: 添加成功

  /admin/attendance/events/{event_id}:
    put:
      summary: 修改考勤事件
      tags: [Attendance]
      parameters:
        - name: event_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                timestamp:
                  type: string
                  format: date-time
                event_type:
                  type: string
                  enum: [clock_in, clock_out]
      responses:
        '200':
          description: 修改成功
    
    delete:
      summary: 删除考勤事件
      tags: [Attendance]
      parameters:
        - name: event_id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '204':
          description: 删除成功

  /attendance/records:
    get:
      summary: 获取考勤记录
      tags: [Attendance]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取考勤记录

  /reports/hours-diff:
    get:
      summary: 获取工时差异报告
      tags: [Reports]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: user_ids
          in: query
          schema:
            type: array
            items:
              type: string
        - name: group_ids
          in: query
          schema:
            type: array
            items:
              type: string
      responses:
        '200':
          description: 成功获取报告

  /schedule/export:
    get:
      summary: 导出班表
      tags: [Schedule]
      parameters:
        - name: start_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          required: true
          schema:
            type: string
            format: date
        - name: format
          in: query
          required: true
          schema:
            type: string
            enum: [excel, pdf, ical]
        - name: user_id
          in: query
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: 成功导出
          content:
            application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
              schema:
                type: string
                format: binary
            application/pdf:
              schema:
                type: string
                format: binary
            text/calendar:
              schema:
                type: string

  /holidays:
    get:
      summary: 获取节假日列表
      tags: [Holidays]
      parameters:
        - name: start_date
          in: query
          schema:
            type: string
            format: date
        - name: end_date
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: 成功获取节假日列表
    
    post:
      summary: 创建自定义节假日(管理员)
      tags: [Holidays]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name, date, type]
              properties:
                name:
                  type: string
                date:
                  type: string
                  format: date
                type:
                  type: string
                  enum: [legal, custom]
                is_working_day:
                  type: boolean
                  default: false
      responses:
        '201':
          description: 创建成功
```

## API 通用规范

**请求规范:**
- Content-Type: `application/json`
- Authorization: `Bearer <JWT_TOKEN>` (除登录/注册外所有端点)
- 所有日期使用 ISO 8601 格式 (YYYY-MM-DD)
- 所有时间戳使用 ISO 8601 格式 (YYYY-MM-DDTHH:mm:ssZ)

**响应规范:**
- 成功响应: 200/201/204 + JSON body (除 204)
- 错误响应: 4xx/5xx + 标准错误格式:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "参数验证失败",
      "details": {"field": "email", "issue": "格式不正确"},
      "timestamp": "2025-10-30T10:00:00Z",
      "request_id": "req_abc123"
    }
  }
  ```

**分页规范:**
- 查询参数: `page` (默认 1), `limit` (默认 20, 最大 100)
- 响应格式:
  ```json
  {
    "items": [...],
    "total": 150,
    "page": 1,
    "limit": 20,
    "has_next": true
  }
  ```

**错误代码:**
- `VALIDATION_ERROR`: 请求参数验证失败
- `AUTHENTICATION_ERROR`: 认证失败
- `AUTHORIZATION_ERROR`: 权限不足
- `NOT_FOUND`: 资源不存在
- `CONFLICT`: 资源冲突(如重复打卡)
- `SCHEDULING_ERROR`: 排班生成失败
- `INTERNAL_ERROR`: 服务器内部错误

---
