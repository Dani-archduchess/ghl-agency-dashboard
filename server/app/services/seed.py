from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import Client, FunnelTemplate


LEAD_GEN_TEMPLATE = {
    "id": "lead-gen-v2",
    "name": "Lead Gen Funnel v2",
    "description": "Six-step lead generation funnel with opt-in, booking, and thank-you flow.",
    "category": "lead_gen",
    "steps": [
        {"key": "step_1", "name": "Landing Page", "type": "landing", "order": 1, "config": {"headline": "Get Your Free Growth Audit", "subheadline": "See the highest-leverage opportunities in your funnel.", "buttonText": "Claim My Audit"}},
        {"key": "step_2", "name": "Lead Capture", "type": "optin", "order": 2, "config": {"fields": ["name", "email", "phone"], "buttonText": "Continue", "privacyText": "No spam. We only use this to follow up."}},
        {"key": "step_3", "name": "Offer Page", "type": "upsell", "order": 3, "config": {"headline": "Want us to build it for you?", "price": "$997", "buttonText": "Upgrade My Funnel"}},
        {"key": "step_4", "name": "Booking Calendar", "type": "booking", "order": 4, "config": {"calendarName": "Strategy Call", "durationMinutes": 30}},
        {"key": "step_5", "name": "Checkout", "type": "checkout", "order": 5, "config": {"productName": "Funnel Buildout Deposit", "amount": 497}},
        {"key": "step_6", "name": "Thank You", "type": "thankyou", "order": 6, "config": {"headline": "You're booked", "nextSteps": "Check your email for confirmation and prep notes."}},
    ],
    "default_config": {"theme": {"primaryColor": "#2563EB", "successColor": "#16A34A"}, "tracking": {"utmSource": "agency-dashboard"}},
}


def seed_database(db: Session) -> None:
    if not db.get(FunnelTemplate, LEAD_GEN_TEMPLATE["id"]):
        db.add(FunnelTemplate(**LEAD_GEN_TEMPLATE))
    if not db.query(Client).first():
        db.add(
            Client(
                name="Jane Smith",
                company_name="Acme Corp",
                subaccount_id="ghl_sub_demo",
                roadmap_url="/client/client_demo",
                password_hash=hash_password("client1234"),
                status="active",
                id="client_demo",
            )
        )
    db.commit()
