from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.schemas.common import FunnelStatus, StepType


class FunnelStepOut(BaseModel):
    id: str
    name: str
    type: StepType
    order: int
    config: dict[str, Any]
    ghlPageId: str | None = None

    @classmethod
    def from_model(cls, step):
        return cls(
            id=step.id,
            name=step.name,
            type=step.type,
            order=step.order,
            config=step.config,
            ghlPageId=step.ghl_page_id,
        )


class FunnelSummary(BaseModel):
    id: str
    name: str
    clientId: str
    clientName: str
    subaccountId: str
    steps: int
    status: FunnelStatus
    ghlFunnelId: str | None = None
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, funnel):
        return cls(
            id=funnel.id,
            name=funnel.name,
            clientId=funnel.client_id,
            clientName=funnel.client.company_name,
            subaccountId=funnel.subaccount_id,
            steps=len(funnel.steps),
            status=funnel.status,
            ghlFunnelId=funnel.ghl_funnel_id,
            createdAt=funnel.created_at,
            updatedAt=funnel.updated_at,
        )


class FunnelDetail(BaseModel):
    id: str
    name: str
    clientId: str
    clientName: str
    subaccountId: str
    templateId: str | None = None
    status: FunnelStatus
    ghlFunnelId: str | None = None
    steps: list[FunnelStepOut]
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, funnel):
        return cls(
            id=funnel.id,
            name=funnel.name,
            clientId=funnel.client_id,
            clientName=funnel.client.company_name,
            subaccountId=funnel.subaccount_id,
            templateId=funnel.template_id,
            status=funnel.status,
            ghlFunnelId=funnel.ghl_funnel_id,
            steps=[FunnelStepOut.from_model(step) for step in funnel.steps],
            createdAt=funnel.created_at,
            updatedAt=funnel.updated_at,
        )


class FunnelCreate(BaseModel):
    templateId: str
    clientId: str
    name: str = Field(min_length=1)
    overrides: dict[str, dict[str, Any]] = Field(default_factory=dict)


class FunnelPatch(BaseModel):
    name: str | None = None
    status: FunnelStatus | None = None
    steps: dict[str, dict[str, Any]] | None = None


class FunnelClone(BaseModel):
    targetClientId: str
    name: str


class FunnelListResponse(BaseModel):
    funnels: list[FunnelSummary]
    total: int


class FunnelCreateResponse(FunnelDetail):
    clientRoadmapUrl: str
