# 8. Core Workflows

以下是系统核心业务流程的序列图:

## 8.1 用户登录流程

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as FastAPI
    participant Auth as Auth Service
    participant DB as MySQL
    
    User->>FE: 输入用户名/密码
    FE->>API: POST /auth/login
    API->>Auth: 验证凭据
    Auth->>DB: 查询用户
    DB-->>Auth: 用户记录
    Auth->>Auth: 验证密码哈希
    alt 验证成功
        Auth->>Auth: 生成 JWT Token
        Auth-->>API: Token + User Info
        API-->>FE: 200 OK + Token
        FE->>FE: 存储 Token (localStorage)
        FE-->>User: 跳转到主界面
    else 验证失败
        Auth-->>API: 认证失败
        API-->>FE: 401 Unauthorized
        FE-->>User: 显示错误提示
    end
```

## 8.2 员工提交排班偏好流程

```mermaid
sequenceDiagram
    actor Employee as 员工
    participant FE as Frontend
    participant API as FastAPI
    participant PrefSvc as Preference Service
    participant DB as MySQL
    
    Employee->>FE: 选择日期和偏好类型
    FE->>FE: 本地验证
    FE->>API: POST /preferences<br/>{date, preference_type}
    API->>API: JWT 验证
    API->>PrefSvc: 创建偏好记录
    PrefSvc->>DB: 检查是否已存在
    alt 已存在
        PrefSvc->>DB: 更新记录
    else 不存在
        PrefSvc->>DB: 插入新记录
    end
    DB-->>PrefSvc: 操作成功
    PrefSvc-->>API: Preference 对象
    API-->>FE: 201 Created
    FE->>FE: 更新 UI 显示
    FE-->>Employee: 显示成功提示
```

## 8.3 排班表生成流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend
    participant API as FastAPI
    participant SchedSvc as Schedule Service
    participant Engine as Scheduling Engine
    participant DB as MySQL
    
    Admin->>FE: 配置时间范围和满员规则
    FE->>API: POST /admin/schedule/generate
    API->>API: JWT + 权限验证
    API->>SchedSvc: 触发排班生成
    
    par 异步处理(可选)
        SchedSvc-->>API: 202 Accepted (处理中)
        API-->>FE: 202 Processing
        FE-->>Admin: 显示 "生成中..."
    end
    
    SchedSvc->>DB: 查询用户、偏好、班次
    DB-->>SchedSvc: 数据集合
    SchedSvc->>Engine: 调用排班算法
    Engine->>Engine: 约束求解(CSP)
    
    alt 找到解
        Engine-->>SchedSvc: 排班结果
        SchedSvc->>DB: 批量插入 Schedule 记录
        DB-->>SchedSvc: 插入成功
        SchedSvc-->>API: 成功
        API-->>FE: 200 OK + Schedule Data
        FE->>FE: 刷新日历视图
        FE-->>Admin: 显示成功 + 班表
    else 无解/超时
        Engine-->>SchedSvc: 无解或超时
        SchedSvc-->>API: 失败信息
        API-->>FE: 400 Bad Request + Error
        FE-->>Admin: 显示错误(无法生成)
    end
```

## 8.4 移动端二维码打卡流程

```mermaid
sequenceDiagram
    actor Employee as 员工
    participant Mobile as Mobile App<br/>(Capacitor)
    participant Camera as Camera Plugin
    participant API as FastAPI
    participant AttendSvc as Attendance Service
    participant DB as MySQL
    
    Employee->>Mobile: 点击 "打卡" 按钮
    Mobile->>Camera: 请求摄像头权限
    alt 权限允许
        Camera-->>Mobile: 权限授予
        Mobile->>Camera: 启动扫描
        Camera-->>Mobile: 显示扫描界面
        Employee->>Camera: 扫描物理二维码
        Camera->>Camera: 识别二维码
        Camera-->>Mobile: 返回 QR 数据
        
        Mobile->>API: POST /attendance/clock<br/>{checkpoint_id, qr_code_data, event_type}
        API->>API: JWT 验证
        API->>AttendSvc: 处理打卡
        AttendSvc->>DB: 验证 checkpoint + qr_code_data
        DB-->>AttendSvc: 验证通过
        AttendSvc->>DB: 检查重复打卡
        alt 未重复
            AttendSvc->>DB: 插入 AttendanceEvent
            DB-->>AttendSvc: 插入成功
            AttendSvc->>AttendSvc: 触发考勤记录计算(异步)
            AttendSvc-->>API: 成功
            API-->>Mobile: 201 Created
            Mobile-->>Employee: 显示 "打卡成功"
        else 重复打卡
            AttendSvc-->>API: 冲突错误
            API-->>Mobile: 400 Conflict
            Mobile-->>Employee: 显示 "已打过卡"
        end
    else 权限拒绝
        Camera-->>Mobile: 权限被拒
        Mobile-->>Employee: 提示开启摄像头权限
    end
```

## 8.5 管理员手动修改考勤流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend (Desktop)
    participant API as FastAPI
    participant AttendSvc as Attendance Service
    participant AuditSvc as Audit Service
    participant DB as MySQL
    
    Admin->>FE: 搜索员工考勤记录
    FE->>API: GET /admin/attendance/events?user_id=X
    API-->>FE: 考勤事件列表
    FE-->>Admin: 显示记录列表
    
    Admin->>FE: 选择记录并编辑/删除
    
    alt 修改记录
        Admin->>FE: 修改时间戳
        FE->>API: PUT /admin/attendance/events/{id}
        API->>API: JWT + 管理员权限验证
        API->>AttendSvc: 更新事件
        AttendSvc->>DB: 读取旧值
        DB-->>AttendSvc: 旧记录
        AttendSvc->>DB: 更新记录
        AttendSvc->>AuditSvc: 记录审计日志
        AuditSvc->>DB: 插入 AuditLog
        AttendSvc->>AttendSvc: 触发重新计算考勤状态
        AttendSvc-->>API: 更新成功
        API-->>FE: 200 OK
        FE-->>Admin: 显示成功 + 刷新列表
    else 删除记录
        Admin->>FE: 确认删除
        FE->>API: DELETE /admin/attendance/events/{id}
        API->>AttendSvc: 删除事件
        AttendSvc->>DB: 读取旧值
        AttendSvc->>DB: 删除记录
        AttendSvc->>AuditSvc: 记录审计日志
        AuditSvc->>DB: 插入 AuditLog
        AttendSvc-->>API: 删除成功
        API-->>FE: 204 No Content
        FE-->>Admin: 显示成功 + 刷新列表
    end
```

## 8.6 工时差异报告生成流程

```mermaid
sequenceDiagram
    actor Admin as 管理员
    participant FE as Frontend
    participant API as FastAPI
    participant ReportSvc as Report Service
    participant DB as MySQL
    
    Admin->>FE: 选择时间范围和筛选条件
    FE->>API: GET /reports/hours-diff?start_date=X&end_date=Y
    API->>ReportSvc: 生成报告
    ReportSvc->>DB: 查询 AttendanceRecords + Schedules
    DB-->>ReportSvc: 记录列表
    ReportSvc->>ReportSvc: 计算工时差异<br/>(actual_hours - planned_hours)
    ReportSvc->>ReportSvc: 汇总统计数据
    ReportSvc-->>API: 报告数据
    API-->>FE: 200 OK + Report JSON
    FE->>FE: 渲染表格/图表
    FE-->>Admin: 显示报告
    
    opt 导出
        Admin->>FE: 点击导出 (Excel/PDF)
        FE->>API: GET /schedule/export?format=excel
        API->>ReportSvc: 生成导出文件
        ReportSvc->>ReportSvc: 使用 openpyxl/WeasyPrint
        ReportSvc-->>API: 文件二进制流
        API-->>FE: 文件下载
        FE-->>Admin: 浏览器下载文件
    end
```

---
