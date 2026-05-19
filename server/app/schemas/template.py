from datetime import datetime
from typing import Any

from pydantic import BaseModel

from app.schemas.common import TemplateCategory


class TemplateCreate(BaseModel):
    id: str
    name: str
    description: str
    category: TemplateCategory
    steps: list[dict[str, Any]]
    defaultConfig: dict[str, Any] = {}


class TemplateOut(TemplateCreate):
    createdAt: datetime | None = None

    @classmethod
    def from_model(cls, template):
        return cls(
            id=template.id,
            name=template.name,
            description=template.description,
            category=template.category,
            steps=template.steps,
            defaultConfig=template.default_config,
            createdAt=template.created_at,
        )
