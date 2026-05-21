from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_password, require_hermes_api_key, verify_password
from app.db.session import get_db
from app.models import Client
from app.schemas.client import ClientCreate, ClientLogin, ClientOut

router = APIRouter(prefix="/clients", dependencies=[Depends(require_hermes_api_key)])


@router.get("", response_model=list[ClientOut])
def list_clients(db: Session = Depends(get_db)):
    return [ClientOut.from_model(client) for client in db.query(Client).order_by(Client.created_at.desc())]


@router.post("", response_model=ClientOut)
def create_client(payload: ClientCreate, db: Session = Depends(get_db)):
    if db.query(Client).filter(Client.subaccount_id == payload.subaccountId).first():
        raise HTTPException(status_code=409, detail="A client with this subaccount ID already exists")
    client = Client(
        name=payload.name,
        company_name=payload.companyName,
        phone=payload.phone,
        email=payload.email,
        subaccount_id=payload.subaccountId,
        roadmap_url=f"/client/{{id}}",
        password_hash=hash_password(payload.password),
        status=payload.status,
        tags={"items": payload.tags} if payload.tags else None,
    )
    db.add(client)
    db.flush()
    client.roadmap_url = f"/client/{client.id}"
    db.commit()
    db.refresh(client)
    return ClientOut.from_model(client)


@router.get("/{client_id}", response_model=ClientOut)
def get_client(client_id: str, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return ClientOut.from_model(client)


@router.delete("/{client_id}", status_code=204)
def delete_client(client_id: str, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    db.delete(client)
    db.commit()
