from typing import Any

from sqlalchemy import String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class FunnelTemplate(Base, TimestampMixin):
    __tablename__ = "funnel_templates"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String(180))
    description: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(32), index=True)
    steps: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, default=list)
    default_config: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict)

    funnels = relationship("Funnel", back_populates="template")
