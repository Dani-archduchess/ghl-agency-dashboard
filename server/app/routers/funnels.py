from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_hermes_api_key
from app.db.session import get_db
from app.schemas.common import FunnelStatus
from app.schemas.funnel import FunnelClone, FunnelCreate, FunnelCreateResponse, FunnelDetail, FunnelListResponse, FunnelPatch, FunnelSummary
from app.services.funnels import FunnelService

router = APIRouter(prefix="/funnels", dependencies=[Depends(require_hermes_api_key)])


@router.get("", response_model=FunnelListResponse)
def list_funnels(clientId: str | None = None, status: FunnelStatus | None = None, search: str | None = None, db: Session = Depends(get_db)):
    funnels = FunnelService(db).list(clientId, status, search)
    return FunnelListResponse(funnels=[FunnelSummary.from_model(funnel) for funnel in funnels], total=len(funnels))


@router.post("", response_model=FunnelCreateResponse)
async def create_funnel(payload: FunnelCreate, db: Session = Depends(get_db)):
    funnel = await FunnelService(db).create(payload)
    return FunnelCreateResponse(**FunnelDetail.from_model(funnel).model_dump(), clientRoadmapUrl=funnel.client.roadmap_url)


@router.get("/{funnel_id}", response_model=FunnelDetail)
def get_funnel(funnel_id: str, db: Session = Depends(get_db)):
    return FunnelDetail.from_model(FunnelService(db).get(funnel_id))


@router.patch("/{funnel_id}", response_model=FunnelDetail)
async def update_funnel(funnel_id: str, payload: FunnelPatch, db: Session = Depends(get_db)):
    return FunnelDetail.from_model(await FunnelService(db).update(funnel_id, payload))


@router.post("/{funnel_id}/clone", response_model=FunnelDetail)
async def clone_funnel(funnel_id: str, payload: FunnelClone, db: Session = Depends(get_db)):
    return FunnelDetail.from_model(await FunnelService(db).clone(funnel_id, payload))


@router.delete("/{funnel_id}", status_code=204)
def delete_funnel(funnel_id: str, db: Session = Depends(get_db)):
    FunnelService(db).archive(funnel_id)
