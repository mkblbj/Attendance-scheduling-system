# Attendance API

FastAPI backend for Attendance Scheduling System.

## Setup

```bash
poetry install
```

## Development

```bash
poetry run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

## Testing

```bash
poetry run pytest
```

## Code Quality

```bash
# Format code
poetry run black .

# Lint code
poetry run ruff check .
```

