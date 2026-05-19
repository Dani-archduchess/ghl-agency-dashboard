from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.security import hash_password, require_hermes_api_key, verify_password
from app.db.session import get_db
from app.models import Client
from app.schemas.client import ClientCreate, ClientLogin, ClientOut
from app.schemas.common import ClientStatus
from app.schemas.funnel import FunnelDetail
from app.schemas.ticket import TicketOut

router = APIRouter(prefix="/clients")


@router.get("", response_model=list[ClientOut], dependencies=[Depends(require_hermes_api_key)])
def list_clients(status: ClientStatus | None = None, search: str | None = None, db: Session = Depends(get_db)):
    query = select(Client)
    if status:
        query = query.where(Client.status == status)
    if search:
        query = query.where(or_(Client.name.ilike(f"%{search}%"), Client.company_name.ilike(f"%{search}%")))
    return [ClientOut.from_model(client) for client in db.scalars(query.order_by(Client.company_name))]


@router.post("", response_model=ClientOut, dependencies=[Depends(require_hermes_api_key)])
def create_client(payload: ClientCreate, db: Session = Depends(get_db)):
    client = Client(
        name=payload.name,
        company_name=payload.companyName,
        subaccount_id=payload.subaccountId,
        roadmap_url="",
        password_hash=hash_password(payload.password),
        status=payload.status,
    )
    db.add(client)
    db.flush()
    client.roadmap_url = f"/client/{client.id}"
    db.commit()
    db.refresh(client)
    return ClientOut.from_model(client)


@router.get("/{client_id}", dependencies=[Depends(require_hermes_api_key)])
def get_client(client_id: str, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return {
        **ClientOut.from_model(client).model_dump(),
        "funnels": [FunnelDetail.from_model(funnel) for funnel in client.funnels if not funnel.archived_at],
        "tickets": [TicketOut.from_model(ticket) for ticket in client.tickets],
    }


@router.get("/{client_id}/funnels", response_model=list[FunnelDetail], dependencies=[Depends(require_hermes_api_key)])
def get_client_funnels(client_id: str, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return [FunnelDetail.from_model(funnel) for funnel in client.funnels if not funnel.archived_at]


@router.post("/{client_id}/login")
def client_login(client_id: str, payload: ClientLogin, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client or not verify_password(payload.password, client.password_hash):
        raise HTTPException(status_code=401, detail="Invalid client password")
    return {"client": ClientOut.from_model(client)}


@router.get("/{client_id}/portal")
def client_portal(client_id: str, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return {
        "client": ClientOut.from_model(client),
        "funnels": [FunnelDetail.from_model(funnel) for funnel in client.funnels if not funnel.archived_at],
        "tickets": [TicketOut.from_model(ticket) for ticket in client.tickets],
    }
