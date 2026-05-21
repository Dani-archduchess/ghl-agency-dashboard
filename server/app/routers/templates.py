from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_hermes_api_key
from app.db.session import get_db
from app.models import Funnel, FunnelTemplate
from app.models.base import new_id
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
    if payload.funnelId:
        funnel = db.get(Funnel, payload.funnelId)
        if not funnel or funnel.archived_at:
            raise HTTPException(status_code=404, detail="Funnel not found")
        steps = []
        for index, step in enumerate(funnel.steps, start=1):
            steps.append({
                "key": f"step_{index}",
                "name": step.name,
                "order": step.order,
                "description": step.description or "",
                "agent_instructions": step.agent_instructions or "",
            })
        template = FunnelTemplate(
            id=payload.id or new_id("template"),
            name=payload.name,
            description=payload.description or f"Saved from {funnel.name}.",
            category=payload.category,
            steps=steps,
            default_config=payload.defaultConfig,
        )
        db.add(template)
        db.commit()
        db.refresh(template)
        return TemplateOut.from_model(template)

    if not payload.steps:
        raise HTTPException(status_code=422, detail="Template steps are required when funnelId is not provided")
    template = FunnelTemplate(
        id=payload.id or new_id("template"),
        name=payload.name,
        description=payload.description,
        category=payload.category,
        steps=[step.model_dump(mode="json") for step in payload.steps],
        default_config=payload.defaultConfig,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return TemplateOut.from_model(template)


@router.put("/{template_id}", response_model=TemplateOut)
def update_template(template_id: str, payload: TemplateCreate, db: Session = Depends(get_db)):
    template = db.get(FunnelTemplate, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    if not payload.steps:
        raise HTTPException(status_code=422, detail="Template steps are required")

    template.name = payload.name
    template.description = payload.description
    template.category = payload.category
    template.steps = [step.model_dump(mode="json") for step in payload.steps]
    template.default_config = payload.defaultConfig

    db.commit()
    db.refresh(template)
    return TemplateOut.from_model(template)


@router.delete("/{template_id}", status_code=204)
def delete_template(template_id: str, db: Session = Depends(get_db)):
    template = db.get(FunnelTemplate, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    db.delete(template)
    db.commit()
