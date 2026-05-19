from time import monotonic

from fastapi import APIRouter

from app.services.ghl.hybrid import HybridGHLIntegration

router = APIRouter()
started_at = monotonic()


@router.get("/health")
async def health():
    return {"status": "ok", "ghlConnected": await HybridGHLIntegration().health(), "uptime": int(monotonic() - started_at)}
