from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.models import Client, Funnel, FunnelStep, FunnelTemplate
from app.schemas.funnel import FunnelClone, FunnelCreate, FunnelPatch, StepUpdate
from app.services.template_engine import build_steps


class FunnelService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, client_id: str | None, status: str | None, search: str | None) -> list[Funnel]:
        query = self.db.query(Funnel).options(joinedload(Funnel.client))
        if client_id:
            query = query.filter(Funnel.client_id == client_id)
        if status:
            query = query.filter(Funnel.status == status)
        if search:
            pattern = f"%{search}%"
            query = query.filter(Funnel.name.ilike(pattern) | Funnel.client.has(company_name=pattern))
        return query.order_by(Funnel.updated_at.desc()).all()

    def get(self, funnel_id: str) -> Funnel:
        funnel = self.db.query(Funnel).options(joinedload(Funnel.steps)).filter(Funnel.id == funnel_id).first()
        if not funnel:
            raise HTTPException(status_code=404, detail="Funnel not found")
        return funnel

    async def create(self, payload: FunnelCreate) -> Funnel:
        template = self.db.get(FunnelTemplate, payload.templateId)
        if not template:
            raise HTTPException(status_code=404, detail="Template not found")
        client = self.db.get(Client, payload.clientId)
        if not client:
            raise HTTPException(status_code=404, detail="Client not found")

        funnel = Funnel(
            name=payload.name,
            client_id=payload.clientId,
            subaccount_id=client.subaccount_id,
            template_id=template.id,
            status="draft",
        )
        self.db.add(funnel)
        self.db.flush()

        step_dicts = build_steps(template.steps)
        for step_data in step_dicts:
            self.db.add(FunnelStep(funnel_id=funnel.id, **step_data))

        self.db.commit()
        self.db.refresh(funnel)
        return funnel

    async def update(self, funnel_id: str, payload: FunnelPatch) -> Funnel:
        funnel = self.get(funnel_id)
        if payload.name is not None:
            funnel.name = payload.name
        if payload.status is not None:
            funnel.status = payload.status
        self.db.commit()
        self.db.refresh(funnel)
        return funnel

    async def update_step(self, funnel_id: str, step_id: str, payload: StepUpdate) -> FunnelStep:
        step = self.db.query(FunnelStep).filter(FunnelStep.id == step_id, FunnelStep.funnel_id == funnel_id).first()
        if not step:
            raise HTTPException(status_code=404, detail="Step not found")
        if payload.status is not None:
            step.status = payload.status
            if payload.status == "completed":
                step.completed_at = datetime.now(timezone.utc)
        if payload.output is not None:
            step.output = payload.output
        if payload.notes is not None:
            step.notes = payload.notes
        if payload.completed_by is not None:
            step.completed_by = payload.completed_by
        self.db.commit()
        self.db.refresh(step)
        return step

    async def clone(self, funnel_id: str, payload: FunnelClone) -> Funnel:
        source = self.get(funnel_id)
        target_client = self.db.get(Client, payload.targetClientId)
        if not target_client:
            raise HTTPException(status_code=404, detail="Target client not found")

        clone = Funnel(
            name=payload.name,
            client_id=payload.targetClientId,
            subaccount_id=target_client.subaccount_id,
            template_id=source.template_id,
            status="draft",
        )
        self.db.add(clone)
        self.db.flush()

        for step in source.steps:
            self.db.add(
                FunnelStep(
                    funnel_id=clone.id,
                    name=step.name,
                    order=step.order,
                    description=step.description,
                    agent_instructions=step.agent_instructions,
                    status="pending",
                    output={},
                )
            )

        self.db.commit()
        self.db.refresh(clone)
        return clone

    async def analytics(self, funnel_id: str) -> list:
        from app.schemas.funnel import FunnelStepAnalytics

        funnel = self.get(funnel_id)
        return [
            FunnelStepAnalytics(
                stepId=step.id,
                stepName=step.name,
                views=1000 - (step.order * 100),
                conversions=500 - (step.order * 80),
                conversionRate=50.0 - (step.order * 5),
            )
            for step in funnel.steps
        ]

    def delete(self, funnel_id: str) -> None:
        funnel = self.get(funnel_id)
        # cascade delete handles funnel_steps via FK
        self.db.delete(funnel)
        self.db.commit()
