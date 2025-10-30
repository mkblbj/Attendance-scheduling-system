# 7. External APIs

## 7.1 日本节假日 API (可选)

- **Purpose:** 获取日本法定节假日数据,用于日历显示
- **Documentation:** https://holidays-jp.github.io/ 或使用 Python `holidays` 库
- **Base URL(s):** 
  - API: https://holidays-jp.github.io/api/v1/
  - Python 库: `pip install holidays` (本地计算,无需 API 调用)
- **Authentication:** 无需认证(公开 API 或本地库)
- **Rate Limits:** 无限制(如果使用 Python 库)

**Key Endpoints Used:**
- `GET /date/{year}.json` - 获取指定年份的日本节假日列表

**Integration Notes:**
- **推荐方案:** 使用 Python `holidays` 库在后端本地计算,避免外部依赖
- **备选方案:** 调用公开 API,缓存结果到数据库(按年度更新)
- 自定义节假日由管理员在系统中创建,存储在数据库中

**示例代码(Python holidays 库):**
```python
import holidays
from datetime import date

jp_holidays = holidays.Japan()
if date(2025, 1, 1) in jp_holidays:
    print(jp_holidays.get(date(2025, 1, 1)))  # "元日"
```

---
