# Hermes API Server

FastAPI backend for the GoHighLevel Agency Dashboard.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
createdb ghl_dashboard
alembic upgrade head
uvicorn app.main:app --reload --port 3001
```

Set `DATABASE_URL` and `HERMES_API_KEY` in the project root `.env`.
