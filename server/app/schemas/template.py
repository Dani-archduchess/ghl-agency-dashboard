from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.schemas.common import TemplateCategory


class TemplateStep(BaseModel):
    key: str | None = None
    name: str = Field(min_length=1)
    order: int | None = Field(default=None, ge=1)
    description: str = ""
    agent_instructions: str = ""


class TemplateCreate(BaseModel):
    id: str | None = None
    funnelId: str | None = None
    name: str = Field(min_length=1)
    description: str = ""
    category: TemplateCategory = TemplateCategory.custom
    steps: list[TemplateStep] = Field(default_factory=list)
    defaultConfig: dict[str, Any] = Field(default_factory=dict)


class TemplateOut(TemplateCreate):
    createdAt: datetime | None = None

    @classmethod
    def from_model(cls, template):
        return cls(
            id=template.id,
            name=template.name,
            description=template.description,
            category=template.category,
            steps=[TemplateStep.model_validate(step) for step in template.steps],
            defaultConfig=template.default_config,
            createdAt=template.created_at,
        )
