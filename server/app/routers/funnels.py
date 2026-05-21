from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import require_hermes_api_key
from app.db.session import get_db
from app.schemas.funnel import (
    FunnelAnalyticsResponse,
    FunnelClone,
    FunnelCreate,
    FunnelCreateResponse,
    FunnelDetail,
    FunnelListResponse,
    FunnelPatch,
    FunnelStepOut,
    FunnelSummary,
    StepUpdate,
)
from app.services.funnels import FunnelService

router = APIRouter(prefix="/funnels", dependencies=[Depends(require_hermes_api_key)])


@router.get("", response_model=FunnelListResponse)
def list_funnels(clientId: str | None = None, status: str | None = None, search: str | None = None, db: Session = Depends(get_db)):
    service = FunnelService(db)
    funnels = service.list(clientId, status, search)
    return FunnelListResponse(funnels=[FunnelSummary.from_model(f) for f in funnels], total=len(funnels))


@router.post("", response_model=FunnelCreateResponse)
async def create_funnel(payload: FunnelCreate, db: Session = Depends(get_db)):
    service = FunnelService(db)
    funnel = await service.create(payload)
    return FunnelCreateResponse(
        **FunnelDetail.from_model(funnel).model_dump(),
        clientRoadmapUrl=f"/client/{funnel.client_id}",
    )


@router.get("/{funnel_id}", response_model=FunnelDetail)
def get_funnel(funnel_id: str, db: Session = Depends(get_db)):
    service = FunnelService(db)
    return FunnelDetail.from_model(service.get(funnel_id))


@router.get("/{funnel_id}/analytics", response_model=FunnelAnalyticsResponse)
async def get_funnel_analytics(funnel_id: str, db: Session = Depends(get_db)):
    service = FunnelService(db)
    analytics = await service.analytics(funnel_id)
    return FunnelAnalyticsResponse(funnelId=funnel_id, analytics=analytics)


@router.patch("/{funnel_id}", response_model=FunnelDetail)
async def update_funnel(funnel_id: str, payload: FunnelPatch, db: Session = Depends(get_db)):
    service = FunnelService(db)
    return FunnelDetail.from_model(await service.update(funnel_id, payload))


@router.patch("/{funnel_id}/steps/{step_id}", response_model=FunnelStepOut)
async def update_funnel_step(funnel_id: str, step_id: str, payload: StepUpdate, db: Session = Depends(get_db)):
    service = FunnelService(db)
    step = await service.update_step(funnel_id, step_id, payload)
    return FunnelStepOut.from_model(step)


@router.post("/{funnel_id}/clone", response_model=FunnelCreateResponse)
async def clone_funnel(funnel_id: str, payload: FunnelClone, db: Session = Depends(get_db)):
    service = FunnelService(db)
    clone = await service.clone(funnel_id, payload)
    return FunnelCreateResponse(
        **FunnelDetail.from_model(clone).model_dump(),
        clientRoadmapUrl=f"/client/{clone.client_id}",
    )


@router.delete("/{funnel_id}", status_code=204)
def delete_funnel(funnel_id: str, db: Session = Depends(get_db)):
    service = FunnelService(db)
    service.delete(funnel_id)
