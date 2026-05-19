from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_hermes_api_key
from app.db.session import get_db
from app.models import Ticket
from app.schemas.common import TicketStatus
from app.schemas.ticket import TicketCreate, TicketOut, TicketPatch, TicketResolve
from app.schemas.funnel import FunnelPatch
from app.services.funnels import FunnelService

router = APIRouter(prefix="/tickets")


@router.get("", response_model=list[TicketOut], dependencies=[Depends(require_hermes_api_key)])
def list_tickets(clientId: str | None = None, status: TicketStatus | None = None, db: Session = Depends(get_db)):
    query = select(Ticket)
    if clientId:
        query = query.where(Ticket.client_id == clientId)
    if status:
        query = query.where(Ticket.status == status)
    return [TicketOut.from_model(ticket) for ticket in db.scalars(query.order_by(Ticket.created_at.desc()))]


@router.post("", response_model=TicketOut)
def create_ticket(payload: TicketCreate, db: Session = Depends(get_db)):
    ticket = Ticket(client_id=payload.clientId, funnel_id=payload.funnelId, request=payload.request, priority=payload.priority)
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return TicketOut.from_model(ticket)


@router.get("/{ticket_id}", response_model=TicketOut, dependencies=[Depends(require_hermes_api_key)])
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return TicketOut.from_model(ticket)


@router.patch("/{ticket_id}", response_model=TicketOut, dependencies=[Depends(require_hermes_api_key)])
def update_ticket(ticket_id: str, payload: TicketPatch, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    ticket.status = payload.status
    db.commit()
    db.refresh(ticket)
    return TicketOut.from_model(ticket)


@router.post("/{ticket_id}/resolve", response_model=TicketOut, dependencies=[Depends(require_hermes_api_key)])
async def resolve_ticket(ticket_id: str, payload: TicketResolve, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if payload.funnelChanges and payload.funnelChanges.get("funnelId"):
        await FunnelService(db).update(payload.funnelChanges["funnelId"], FunnelPatch(steps=payload.funnelChanges.get("steps", {})))
    ticket.status = "done"
    ticket.resolution_message = payload.message
    ticket.resolved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(ticket)
    return TicketOut.from_model(ticket)
