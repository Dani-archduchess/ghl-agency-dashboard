from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import Client, FunnelTemplate


PRODUCT_LAUNCH_TEMPLATE = {
    "id": "product-launch-v1",
    "name": "Product Launch Funnel",
    "description": "End-to-end funnel for launching a new product — research, offer design, architecture, messaging, and deployment.",
    "category": "product_launch",
    "steps": [
        {
            "key": "step_1",
            "name": "Product & Market Research",
            "order": 1,
            "description": "Analyze the product, target market, competitors, and existing customer data to inform funnel strategy.",
            "agent_instructions": "Research {product.name} in {product.category}. Identify top 3 competitor products and their pricing. Find 5 pain points or desires the product solves. Output: { productSummary, competitors: [{name, price, positioning}], painPoints: [...] }",
        },
        {
            "key": "step_2",
            "name": "Offer & Pricing Strategy",
            "order": 2,
            "description": "Define the core offer, pricing tiers, upsells, and guarantees that will anchor the funnel.",
            "agent_instructions": "Based on Step 1 research, design 3 pricing tiers. Define the primary offer and at least 1 upsell. Include guarantee/risk reversal language. Output: { offer: {name, description, price}, pricingTiers: [{name, price, features}], upsells: [{name, price, trigger}], guarantee: '...' }",
        },
        {
            "key": "step_3",
            "name": "Funnel Architecture",
            "order": 3,
            "description": "Map the full funnel flow — entry points, stages, conversions, and exit paths.",
            "agent_instructions": "Design a {stages}-stage funnel from awareness to purchase. Define what happens at each stage (email, call, ad, SMS, etc). Set conversion targets per stage. Output: { stages: [{name, action, channel, conversionTarget}], entryPoints: [{source, targetStage}] }",
        },
        {
            "key": "step_4",
            "name": "Messaging & Copy",
            "order": 4,
            "description": "Write all funnel copy — ads, emails, SMS sequences, sales pages, and follow-ups.",
            "agent_instructions": "Using the offer from Step 2 and architecture from Step 3, write copy for every touchpoint in the funnel. Match {brand.tone} tone. Address {targetAudience}. Output: { messages: [{stage, channel, subject, body, cta}] }",
        },
        {
            "key": "step_5",
            "name": "Setup & Automation",
            "order": 5,
            "description": "Build the funnel in GoHighLevel — automations, triggers, and sequences.",
            "agent_instructions": "Create automations in GHL for each funnel stage from Step 3. Set up email/SMS sequences per touchpoint from Step 4. Configure triggers, delays, and conditional splits. Output: { automations: [{name, ghlId, steps}], sequences: [{name, ghlId, messages}] }",
        },
        {
            "key": "step_6",
            "name": "Review & Handoff",
            "order": 6,
            "description": "Final review of the complete funnel before going live. Generate a client-ready summary.",
            "agent_instructions": "Verify every step is complete and outputs are consistent across steps. Check for gaps in the funnel flow. Generate a one-page summary for the client. Output: { summary: '...', gaps: [...], readyForLaunch: bool }",
        },
    ],
    "default_config": {"theme": {"primaryColor": "#2563EB", "successColor": "#16A34A"}},
}


def seed_database(db: Session) -> None:
    if not db.get(FunnelTemplate, PRODUCT_LAUNCH_TEMPLATE["id"]):
        db.add(FunnelTemplate(**PRODUCT_LAUNCH_TEMPLATE))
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
