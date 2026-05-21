from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ClientStatus


class ClientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    companyName: str = Field(min_length=1, max_length=200)
    phone: str | None = Field(default=None, max_length=30)
    email: str | None = None
    subaccountId: str
    password: str = Field(min_length=8)
    status: ClientStatus = ClientStatus.onboarding
    tags: list[str] | None = None


class ClientLogin(BaseModel):
    password: str


class ClientOut(BaseModel):
    id: str
    name: str
    companyName: str
    phone: str | None = None
    email: str | None = None
    subaccountId: str
    roadmapUrl: str
    status: str
    createdAt: datetime
    lastActivityAt: datetime | None = None
    tags: list[str] | None = None

    @classmethod
    def from_model(cls, client):
        return cls(
            id=client.id,
            name=client.name,
            companyName=client.company_name,
            phone=client.phone,
            email=client.email,
            subaccountId=client.subaccount_id,
            roadmapUrl=client.roadmap_url,
            status=client.status,
            createdAt=client.created_at,
            lastActivityAt=client.last_activity_at,
            tags=client.tags.get("items") if isinstance(client.tags, dict) else (list(client.tags) if client.tags else None),
        )