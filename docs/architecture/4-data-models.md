# 4. Data Models

以下是系统的核心数据模型,这些模型将在前后端共享(通过 TypeScript 接口)并映射到数据库表。

## 4.1 User (用户)

**Purpose:** 表示系统用户,包括管理员和普通员工

**Key Attributes:**
- `id`: string (UUID) - 用户唯一标识
- `username`: string - 用户名(用于登录)
- `email`: string - 邮箱地址
- `password_hash`: string - 加密后的密码(仅后端)
- `role`: UserRole enum - 用户角色(admin/staff)
- `full_name`: string - 全名
- `phone`: string? - 联系电话(可选)
- `is_active`: boolean - 是否激活
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff'
}

interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string;
  // password_hash 不暴露给前端
}

interface UserCreateDTO {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  full_name: string;
  phone?: string;
}

interface UserUpdateDTO {
  email?: string;
  full_name?: string;
  phone?: string;
  is_active?: boolean;
}
```

### Relationships
- 一个 User 可以属于多个 Groups (多对多)
- 一个 User 可以有多个 Preferences (一对多)
- 一个 User 可以有多个 Schedules (一对多)
- 一个 User 可以有多个 AttendanceRecords (一对多)

## 4.2 Group (分组)

**Purpose:** 组织用户分组,用于排班和管理

**Key Attributes:**
- `id`: string (UUID) - 分组唯一标识
- `name`: string - 分组名称
- `description`: string? - 分组描述
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
interface Group {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

interface GroupCreateDTO {
  name: string;
  description?: string;
  member_ids?: string[]; // 初始成员
}

interface GroupUpdateDTO {
  name?: string;
  description?: string;
}

interface GroupWithMembers extends Group {
  members: User[];
  member_count: number;
}
```

### Relationships
- 一个 Group 包含多个 Users (多对多,通过 user_groups 关联表)

## 4.3 Shift (班次)

**Purpose:** 定义班次类型和时间段

**Key Attributes:**
- `id`: string (UUID) - 班次唯一标识
- `name`: string - 班次名称(如"早班"、"晚班")
- `start_time`: time - 开始时间
- `end_time`: time - 结束时间
- `color`: string - 颜色代码(如 #FF5733)
- `description`: string? - 班次描述
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
interface Shift {
  id: string;
  name: string;
  start_time: string; // HH:mm 格式
  end_time: string;
  color: string; // Hex color
  description?: string;
  created_at: string;
  updated_at: string;
}

interface ShiftCreateDTO {
  name: string;
  start_time: string;
  end_time: string;
  color: string;
  description?: string;
}

interface ShiftUpdateDTO {
  name?: string;
  start_time?: string;
  end_time?: string;
  color?: string;
  description?: string;
}
```

### Relationships
- 一个 Shift 可以被多个 Schedules 引用 (一对多)

## 4.4 Preference (排班偏好)

**Purpose:** 员工提交的排班时间偏好

**Key Attributes:**
- `id`: string (UUID) - 偏好唯一标识
- `user_id`: string - 用户 ID(外键)
- `date`: date - 日期
- `shift_id`: string? - 班次 ID(如果是班次级别偏好)
- `time_start`: time? - 时间段开始(如果是时间段级别)
- `time_end`: time? - 时间段结束
- `preference_type`: PreferenceType enum - 偏好类型
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
enum PreferenceType {
  PREFERRED = 'preferred',        // 希望上班
  NOT_AVAILABLE = 'not_available' // 绝对不可上班
}

interface Preference {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  shift_id?: string;
  time_start?: string; // HH:mm
  time_end?: string;
  preference_type: PreferenceType;
  created_at: string;
  updated_at: string;
}

interface PreferenceCreateDTO {
  date: string;
  shift_id?: string;
  time_start?: string;
  time_end?: string;
  preference_type: PreferenceType;
}

interface PreferenceBatchCreateDTO {
  preferences: PreferenceCreateDTO[];
}
```

### Relationships
- 一个 Preference 属于一个 User (多对一)
- 一个 Preference 可能引用一个 Shift (多对一,可选)

## 4.5 Schedule (排班表)

**Purpose:** 存储生成的排班结果

**Key Attributes:**
- `id`: string (UUID) - 排班记录唯一标识
- `user_id`: string - 被排班的用户 ID
- `shift_id`: string - 班次 ID
- `date`: date - 排班日期
- `group_id`: string? - 所属分组(可选)
- `status`: ScheduleStatus enum - 排班状态
- `created_by`: string - 创建者 ID(管理员或系统)
- `modified_by`: string? - 最后修改者 ID
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
enum ScheduleStatus {
  SCHEDULED = 'scheduled',   // 已排班
  CONFIRMED = 'confirmed',   // 已确认
  MODIFIED = 'modified',     // 已修改
  CANCELLED = 'cancelled'    // 已取消
}

interface Schedule {
  id: string;
  user_id: string;
  shift_id: string;
  date: string; // YYYY-MM-DD
  group_id?: string;
  status: ScheduleStatus;
  created_by: string;
  modified_by?: string;
  created_at: string;
  updated_at: string;
}

interface ScheduleWithDetails extends Schedule {
  user: User;
  shift: Shift;
  group?: Group;
}

interface ScheduleGenerateRequest {
  start_date: string;
  end_date: string;
  group_ids?: string[];
  staffing_rules: StaffingRule[];
}

interface StaffingRule {
  shift_id: string;
  required_count: number;
  date?: string; // 如果是特定日期的规则
}
```

### Relationships
- 一个 Schedule 属于一个 User (多对一)
- 一个 Schedule 引用一个 Shift (多对一)
- 一个 Schedule 可能属于一个 Group (多对一,可选)

## 4.6 AttendanceCheckpoint (考勤点)

**Purpose:** 定义考勤打卡点和二维码

**Key Attributes:**
- `id`: string (UUID) - 考勤点唯一标识
- `name`: string - 考勤点名称(如"公司大门")
- `location`: string? - 位置描述
- `qr_code_data`: string - 二维码包含的数据
- `qr_code_image_path`: string - 二维码图片存储路径
- `is_active`: boolean - 是否激活
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
interface AttendanceCheckpoint {
  id: string;
  name: string;
  location?: string;
  qr_code_data: string;
  qr_code_image_url: string; // 前端访问 URL
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface CheckpointCreateDTO {
  name: string;
  location?: string;
}
```

### Relationships
- 一个 AttendanceCheckpoint 可以有多个 AttendanceEvents (一对多)

## 4.7 AttendanceEvent (考勤事件)

**Purpose:** 记录每次打卡事件

**Key Attributes:**
- `id`: string (UUID) - 事件唯一标识
- `user_id`: string - 用户 ID
- `checkpoint_id`: string - 考勤点 ID
- `event_type`: EventType enum - 事件类型(上班/下班)
- `timestamp`: datetime - 打卡时间
- `device_info`: string? - 设备信息(可选)
- `is_manual`: boolean - 是否手动添加
- `created_by`: string? - 如果手动添加,记录创建者
- `created_at`: datetime - 记录创建时间

### TypeScript Interface

```typescript
enum EventType {
  CLOCK_IN = 'clock_in',   // 上班打卡
  CLOCK_OUT = 'clock_out'  // 下班打退
}

interface AttendanceEvent {
  id: string;
  user_id: string;
  checkpoint_id: string;
  event_type: EventType;
  timestamp: string; // ISO 8601
  device_info?: string;
  is_manual: boolean;
  created_by?: string;
  created_at: string;
}

interface ClockInRequest {
  checkpoint_id: string;
  qr_code_data: string;
  event_type: EventType;
}

interface ManualEventCreateDTO {
  user_id: string;
  checkpoint_id: string;
  event_type: EventType;
  timestamp: string;
}
```

### Relationships
- 一个 AttendanceEvent 属于一个 User (多对一)
- 一个 AttendanceEvent 属于一个 AttendanceCheckpoint (多对一)

## 4.8 AttendanceRecord (考勤记录汇总)

**Purpose:** 每日考勤状态汇总

**Key Attributes:**
- `id`: string (UUID) - 记录唯一标识
- `user_id`: string - 用户 ID
- `date`: date - 日期
- `status`: AttendanceStatus enum - 出勤状态
- `clock_in_time`: datetime? - 上班时间
- `clock_out_time`: datetime? - 下班时间
- `actual_hours`: float? - 实际工时(小时)
- `planned_hours`: float? - 计划工时(来自排班)
- `hours_diff`: float? - 工时差异
- `notes`: string? - 备注
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
enum AttendanceStatus {
  PRESENT = 'present',   // 出勤
  ABSENT = 'absent',     // 缺勤
  PARTIAL = 'partial'    // 部分出勤(仅打卡一次)
}

interface AttendanceRecord {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  clock_in_time?: string;
  clock_out_time?: string;
  actual_hours?: number;
  planned_hours?: number;
  hours_diff?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface AttendanceRecordWithDetails extends AttendanceRecord {
  user: User;
  schedule?: Schedule;
}

interface AttendanceReportQuery {
  start_date: string;
  end_date: string;
  user_ids?: string[];
  group_ids?: string[];
}
```

### Relationships
- 一个 AttendanceRecord 属于一个 User (多对一)
- 一个 AttendanceRecord 通常对应一个 Schedule (一对一,可选)

## 4.9 Holiday (节假日)

**Purpose:** 存储法定节假日和自定义节假日

**Key Attributes:**
- `id`: string (UUID) - 节假日唯一标识
- `name`: string - 节假日名称
- `date`: date - 日期
- `type`: HolidayType enum - 节假日类型
- `is_working_day`: boolean - 是否工作日(调休)
- `created_at`: datetime - 创建时间
- `updated_at`: datetime - 更新时间

### TypeScript Interface

```typescript
enum HolidayType {
  LEGAL = 'legal',       // 法定节假日
  CUSTOM = 'custom'      // 自定义节假日
}

interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  type: HolidayType;
  is_working_day: boolean;
  created_at: string;
  updated_at: string;
}

interface HolidayCreateDTO {
  name: string;
  date: string;
  type: HolidayType;
  is_working_day?: boolean;
}
```

### Relationships
- 独立实体,无外键关系

## 4.10 AuditLog (审计日志)

**Purpose:** 记录关键操作的审计追踪

**Key Attributes:**
- `id`: string (UUID) - 日志唯一标识
- `user_id`: string - 操作用户 ID
- `action`: string - 操作类型(如 "manual_attendance_edit")
- `entity_type`: string - 实体类型(如 "AttendanceEvent")
- `entity_id`: string - 实体 ID
- `old_value`: JSON? - 修改前的值
- `new_value`: JSON? - 修改后的值
- `ip_address`: string? - IP 地址
- `user_agent`: string? - 用户代理
- `created_at`: datetime - 操作时间

### TypeScript Interface

```typescript
interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_value?: Record<string, any>;
  new_value?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}
```

### Relationships
- 一个 AuditLog 属于一个 User (多对一)

---
