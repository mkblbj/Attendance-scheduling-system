# 19. Monitoring and Observability

## 19.1 Monitoring Stack

- **Frontend Monitoring:** Sentry (错误追踪) + Google Analytics / Plausible (用户行为,可选)
- **Backend Monitoring:** Prometheus (指标收集) + Grafana (可视化) 或云平台监控 (AWS CloudWatch / 阿里云监控)
- **Error Tracking:** Sentry (后端 + 前端统一)
- **Performance Monitoring:** Sentry Performance + 后端自定义指标

## 19.2 Key Metrics

### Frontend Metrics
- **Core Web Vitals:** LCP (Largest Contentful Paint), FID (First Input Delay), CLS (Cumulative Layout Shift)
- **JavaScript Errors:** 错误率、堆栈信息
- **API Response Times:** 按端点统计响应时间
- **User Interactions:** 关键操作成功率 (登录、排班生成、打卡)

### Backend Metrics
- **Request Rate:** 每秒请求数 (RPS)
- **Error Rate:** 4xx/5xx 错误率
- **Response Time:** P50, P90, P99 响应时间
- **Database Query Performance:** 慢查询监控 (> 1s)
- **排班算法性能:** 生成时间分布
- **资源使用:** CPU、内存、磁盘 IO

**实现示例 (Prometheus + FastAPI):**

```python
from prometheus_client import Counter, Histogram, generate_latest
from fastapi import FastAPI, Response

app = FastAPI()

# 定义指标
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration', ['method', 'endpoint'])

@app.middleware("http")
async def prometheus_middleware(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    
    REQUEST_COUNT.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()
    
    REQUEST_DURATION.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)
    
    return response

@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type="text/plain")
```

---
