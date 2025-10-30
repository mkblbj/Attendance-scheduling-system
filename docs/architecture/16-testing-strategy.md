# 16. Testing Strategy

## 16.1 Testing Pyramid

```
           E2E Tests (10%)
          /            \
    Integration Tests (20%)
    /                    \
Frontend Unit (35%)  Backend Unit (35%)
```

## 16.2 Test Organization

### Frontend Tests

```
apps/web/tests/
├── unit/                           # 单元测试
│   ├── components/
│   │   ├── ScheduleCalendar.test.tsx
│   │   └── ...
│   ├── hooks/
│   │   ├── useAuth.test.ts
│   │   └── ...
│   ├── services/
│   │   ├── schedule.service.test.ts
│   │   └── ...
│   └── utils/
│       └── date.test.ts
├── integration/                    # 集成测试
│   └── pages/
│       ├── LoginPage.test.tsx
│       └── ...
└── setup.ts                        # 测试配置
```

### Backend Tests

```
apps/api/tests/
├── unit/                           # 单元测试
│   ├── services/
│   │   ├── test_schedule_service.py
│   │   └── ...
│   ├── repositories/
│   │   └── test_schedule_repository.py
│   └── utils/
│       └── test_jwt.py
├── integration/                    # 集成测试
│   ├── test_auth_api.py
│   ├── test_schedule_api.py
│   └── ...
├── fixtures/                       # 测试数据
│   └── database.py
└── conftest.py                     # Pytest 配置
```

### E2E Tests

```
tests/e2e/
├── login.spec.ts
├── schedule.spec.ts
├── attendance.spec.ts
└── admin.spec.ts
```

## 16.3 Test Examples

### Frontend Component Test

```typescript
// apps/web/tests/unit/components/ScheduleCalendar.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScheduleCalendar } from '@/components/schedule/ScheduleCalendar';
import { useScheduleStore } from '@/stores/scheduleStore';

// Mock Zustand store
vi.mock('@/stores/scheduleStore');

describe('ScheduleCalendar', () => {
  it('renders calendar with schedules', async () => {
    const mockSchedules = [
      {
        id: '1',
        user_id: 'user1',
        shift_id: 'shift1',
        date: '2025-11-01',
        status: 'scheduled'
      }
    ];
    
    const mockShifts = [
      {
        id: 'shift1',
        name: '早班',
        color: '#FF5733',
        start_time: '09:00',
        end_time: '17:00'
      }
    ];
    
    (useScheduleStore as any).mockReturnValue({
      schedules: mockSchedules,
      shifts: mockShifts,
      loading: false
    });
    
    render(<ScheduleCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('早班')).toBeInTheDocument();
    });
  });
  
  it('calls onDateSelect when date is clicked', async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    
    (useScheduleStore as any).mockReturnValue({
      schedules: [],
      shifts: [],
      loading: false
    });
    
    render(<ScheduleCalendar onDateSelect={onDateSelect} />);
    
    const dateCell = screen.getByText('15'); // 假设日历上有 15 号
    await user.click(dateCell);
    
    expect(onDateSelect).toHaveBeenCalledTimes(1);
  });
});
```

### Backend API Test

```python
# apps/api/tests/integration/test_schedule_api.py
import pytest
from httpx import AsyncClient
from datetime import date

@pytest.mark.asyncio
async def test_get_schedules_success(
    async_client: AsyncClient,
    auth_headers: dict,
    sample_schedule
):
    """测试获取排班表"""
    response = await async_client.get(
        "/api/v1/schedule",
        params={
            "start_date": "2025-11-01",
            "end_date": "2025-11-30"
        },
        headers=auth_headers
    )
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert data[0]["id"] == sample_schedule.id

@pytest.mark.asyncio
async def test_generate_schedule_admin_only(
    async_client: AsyncClient,
    staff_auth_headers: dict
):
    """测试非管理员无法生成排班"""
    response = await async_client.post(
        "/api/v1/admin/schedule/generate",
        json={
            "start_date": "2025-11-01",
            "end_date": "2025-11-07",
            "staffing_rules": [
                {"shift_id": "shift1", "required_count": 2}
            ]
        },
        headers=staff_auth_headers
    )
    
    assert response.status_code == 403

@pytest.mark.asyncio
async def test_swap_shifts_success(
    async_client: AsyncClient,
    admin_auth_headers: dict,
    sample_schedules
):
    """测试交换班次"""
    schedule1, schedule2 = sample_schedules
    
    response = await async_client.post(
        "/api/v1/admin/schedule/swap",
        json={
            "schedule_id_1": schedule1.id,
            "schedule_id_2": schedule2.id
        },
        headers=admin_auth_headers
    )
    
    assert response.status_code == 200
    # 验证数据库中班次已交换
    # ...
```

### E2E Test

```typescript
// tests/e2e/schedule.spec.ts
import { test, expect } from '@playwright/test';

test.describe('排班管理', () => {
  test.beforeEach(async ({ page }) => {
    // 登录管理员账号
    await page.goto('/login');
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('管理员可以生成排班表', async ({ page }) => {
    // 进入排班管理页面
    await page.click('text=排班管理');
    await expect(page).toHaveURL('/admin/schedule');
    
    // 选择时间范围
    await page.fill('input[name="start_date"]', '2025-11-01');
    await page.fill('input[name="end_date"]', '2025-11-07');
    
    // 配置满员规则
    await page.click('text=添加规则');
    await page.selectOption('select[name="shift_id"]', '早班');
    await page.fill('input[name="required_count"]', '2');
    
    // 生成排班
    await page.click('button:has-text("生成排班表")');
    
    // 等待生成完成
    await expect(page.locator('text=排班表生成成功')).toBeVisible({
      timeout: 10000
    });
    
    // 验证日历上显示了排班
    const calendarCell = page.locator('.schedule-cell').first();
    await expect(calendarCell).toContainText('早班');
  });

  test('管理员可以交换班次', async ({ page }) => {
    await page.goto('/admin/schedule');
    
    // 进入交换模式
    await page.click('button:has-text("交换班次")');
    
    // 选择两个班次
    await page.click('.schedule-cell:has-text("用户A - 早班")');
    await page.click('.schedule-cell:has-text("用户B - 晚班")');
    
    // 确认交换
    await page.click('button:has-text("确认交换")');
    
    // 验证交换成功
    await expect(page.locator('text=班次交换成功')).toBeVisible();
  });
});
```

---
