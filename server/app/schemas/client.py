from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ClientStatus


class ClientCreate(BaseModel):
    name: str = Field(min_length=1)
    companyName: str = Field(min_length=1)
    subaccountId: str = Field(min_length=1)
    password: str = Field(default="client1234", min_length=8)
    status: ClientStatus = ClientStatus.onboarding


class ClientLogin(BaseModel):
    password: str


class ClientOut(BaseModel):
    id: str
    name: str
    companyName: str
    subaccountId: str
    roadmapUrl: str
    status: ClientStatus
    createdAt: datetime

    @classmethod
    def from_model(cls, client):
        return cls(
            id=client.id,
            name=client.name,
            companyName=client.company_name,
            subaccountId=client.subaccount_id,
            roadmapUrl=client.roadmap_url,
            status=client.status,
            createdAt=client.created_at,
        )
