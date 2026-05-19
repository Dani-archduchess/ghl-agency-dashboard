from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_hermes_api_key
from app.db.session import get_db
from app.models import FunnelTemplate
from app.schemas.common import TemplateCategory
from app.schemas.template import TemplateCreate, TemplateOut

router = APIRouter(prefix="/templates", dependencies=[Depends(require_hermes_api_key)])


@router.get("", response_model=list[TemplateOut])
def list_templates(category: TemplateCategory | None = None, db: Session = Depends(get_db)):
    query = select(FunnelTemplate)
    if category:
        query = query.where(FunnelTemplate.category == category)
    return [TemplateOut.from_model(template) for template in db.scalars(query.order_by(FunnelTemplate.name))]


@router.post("", response_model=TemplateOut)
def create_template(payload: TemplateCreate, db: Session = Depends(get_db)):
    template = FunnelTemplate(
        id=payload.id,
        name=payload.name,
        description=payload.description,
        category=payload.category,
        steps=payload.steps,
        default_config=payload.defaultConfig,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return TemplateOut.from_model(template)
