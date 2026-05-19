from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, new_id


class Client(Base, TimestampMixin):
    __tablename__ = "clients"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: new_id("client"))
    name: Mapped[str] = mapped_column(String(160))
    company_name: Mapped[str] = mapped_column(String(200))
    subaccount_id: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    roadmap_url: Mapped[str] = mapped_column(String(500))
    password_hash: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(32), default="onboarding")

    funnels = relationship("Funnel", back_populates="client", cascade="all, delete-orphan")
    tickets = relationship("Ticket", back_populates="client", cascade="all, delete-orphan")
