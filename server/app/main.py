from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.security import rate_limit
from app.db.session import SessionLocal
from app.routers import clients, funnels, health, templates, tickets
from app.services.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        with SessionLocal() as db:
            seed_database(db)
    except Exception:
        # Migrations/database startup are explicit in production; this keeps import-time tooling usable.
        pass
    yield


app = FastAPI(title="GHL Agency Dashboard Hermes API", version="1.0.0", lifespan=lifespan, dependencies=[Depends(rate_limit)])

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.dashboard_origin, "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(funnels.router, prefix="/api")
app.include_router(clients.router, prefix="/api")
app.include_router(templates.router, prefix="/api")
app.include_router(tickets.router, prefix="/api")


@app.exception_handler(Exception)
async def unhandled_exception(_, exc: Exception):
    return JSONResponse(status_code=500, content={"error": {"code": "INTERNAL_ERROR", "message": str(exc), "status": 500}})
