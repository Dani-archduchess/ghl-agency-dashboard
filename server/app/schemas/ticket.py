from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.schemas.common import Priority, TicketStatus


class TicketCreate(BaseModel):
    clientId: str
    funnelId: str | None = None
    request: str = Field(min_length=3)
    priority: Priority = Priority.medium


class TicketPatch(BaseModel):
    status: TicketStatus


class TicketResolve(BaseModel):
    message: str
    funnelChanges: dict[str, Any] | None = None


class TicketOut(BaseModel):
    id: str
    clientId: str
    clientName: str
    funnelId: str | None = None
    funnelName: str | None = None
    request: str
    status: TicketStatus
    priority: Priority
    createdAt: datetime
    resolvedAt: datetime | None = None

    @classmethod
    def from_model(cls, ticket):
        return cls(
            id=ticket.id,
            clientId=ticket.client_id,
            clientName=ticket.client.company_name,
            funnelId=ticket.funnel_id,
            funnelName=ticket.funnel.name if ticket.funnel else None,
            request=ticket.request,
            status=ticket.status,
            priority=ticket.priority,
            createdAt=ticket.created_at,
            resolvedAt=ticket.resolved_at,
        )
