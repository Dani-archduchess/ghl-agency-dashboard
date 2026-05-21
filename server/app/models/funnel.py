from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, new_id


class Funnel(Base, TimestampMixin):
    __tablename__ = "funnels"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: new_id("funnel"))
    name: Mapped[str] = mapped_column(String(180))
    client_id: Mapped[str] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    subaccount_id: Mapped[str] = mapped_column(String(160))
    template_id: Mapped[str | None] = mapped_column(ForeignKey("funnel_templates.id", ondelete="SET NULL"), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="draft")
    ghl_funnel_id: Mapped[str | None] = mapped_column(String(180), nullable=True)
    archived_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    client = relationship("Client", back_populates="funnels")
    template = relationship("FunnelTemplate", back_populates="funnels")
    steps = relationship("FunnelStep", back_populates="funnel", cascade="all, delete-orphan", order_by="FunnelStep.order")
    tickets = relationship("Ticket", back_populates="funnel")


class FunnelStep(Base, TimestampMixin):
    __tablename__ = "funnel_steps"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: new_id("step"))
    funnel_id: Mapped[str] = mapped_column(ForeignKey("funnels.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(180))
    order: Mapped[int] = mapped_column(Integer)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    agent_instructions: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="pending")
    output: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_by: Mapped[str | None] = mapped_column(String(16), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    funnel = relationship("Funnel", back_populates="steps")
