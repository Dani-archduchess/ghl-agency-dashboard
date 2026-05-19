from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Client, Funnel, FunnelStep, FunnelTemplate
from app.schemas.funnel import FunnelClone, FunnelCreate, FunnelPatch
from app.services.ghl.hybrid import HybridGHLIntegration
from app.services.template_engine import TemplateEngine


class FunnelService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.engine = TemplateEngine()
        self.ghl = HybridGHLIntegration()

    def list(self, client_id: str | None, status: str | None, search: str | None) -> list[Funnel]:
        query = select(Funnel).where(Funnel.archived_at.is_(None))
        if client_id:
            query = query.where(Funnel.client_id == client_id)
        if status:
            query = query.where(Funnel.status == status)
        if search:
            query = query.join(Client).where(or_(Funnel.name.ilike(f"%{search}%"), Client.company_name.ilike(f"%{search}%")))
        return list(self.db.scalars(query.order_by(Funnel.updated_at.desc())))

    def get(self, funnel_id: str) -> Funnel:
        funnel = self.db.get(Funnel, funnel_id)
        if not funnel or funnel.archived_at:
            raise HTTPException(status_code=404, detail="Funnel not found")
        return funnel

    async def create(self, payload: FunnelCreate) -> Funnel:
        client = self.db.get(Client, payload.clientId)
        template = self.db.get(FunnelTemplate, payload.templateId)
        if not client:
            raise HTTPException(status_code=404, detail="Client not found")
        if not template:
            raise HTTPException(status_code=404, detail="Template not found")
        steps = self.engine.build_steps(template.steps, payload.overrides)
        ghl = await self.ghl.create_funnel(client.subaccount_id, {"name": payload.name, "steps": steps, "defaultConfig": template.default_config})
        funnel = Funnel(
            name=payload.name,
            client_id=client.id,
            subaccount_id=client.subaccount_id,
            template_id=template.id,
            status="draft",
            ghl_funnel_id=ghl.get("id"),
        )
        self.db.add(funnel)
        self.db.flush()
        for step in steps:
            self.db.add(FunnelStep(funnel_id=funnel.id, **step))
        self.db.commit()
        self.db.refresh(funnel)
        return funnel

    async def update(self, funnel_id: str, payload: FunnelPatch) -> Funnel:
        funnel = self.get(funnel_id)
        if payload.name is not None:
            funnel.name = payload.name
        if payload.status is not None:
            funnel.status = payload.status
        if payload.steps:
            by_id = {step.id: step for step in funnel.steps}
            for step_id, changes in payload.steps.items():
                if step_id not in by_id:
                    continue
                step = by_id[step_id]
                if "name" in changes:
                    step.name = changes["name"]
                if "config" in changes:
                    step.config = {**step.config, **changes["config"]}
                    await self.ghl.update_funnel_step(funnel.ghl_funnel_id, step.ghl_page_id or step.id, changes["config"])
        self.db.commit()
        self.db.refresh(funnel)
        return funnel

    async def clone(self, funnel_id: str, payload: FunnelClone) -> Funnel:
        source = self.get(funnel_id)
        target_client = self.db.get(Client, payload.targetClientId)
        if not target_client:
            raise HTTPException(status_code=404, detail="Target client not found")
        ghl = await self.ghl.create_funnel(target_client.subaccount_id, {"name": payload.name, "steps": [s.config for s in source.steps]})
        clone = Funnel(
            name=payload.name,
            client_id=target_client.id,
            subaccount_id=target_client.subaccount_id,
            template_id=source.template_id,
            status="draft",
            ghl_funnel_id=ghl.get("id"),
        )
        self.db.add(clone)
        self.db.flush()
        for step in source.steps:
            self.db.add(FunnelStep(funnel_id=clone.id, name=step.name, type=step.type, order=step.order, config=step.config))
        self.db.commit()
        self.db.refresh(clone)
        return clone

    def archive(self, funnel_id: str) -> None:
        funnel = self.get(funnel_id)
        funnel.archived_at = datetime.now(timezone.utc)
        self.db.commit()
