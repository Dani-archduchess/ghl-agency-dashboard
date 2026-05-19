from enum import StrEnum


class ClientStatus(StrEnum):
    onboarding = "onboarding"
    active = "active"
    paused = "paused"


class FunnelStatus(StrEnum):
    draft = "draft"
    active = "active"
    paused = "paused"


class StepType(StrEnum):
    landing = "landing"
    optin = "optin"
    upsell = "upsell"
    downsell = "downsell"
    thankyou = "thankyou"
    booking = "booking"
    checkout = "checkout"


class TicketStatus(StrEnum):
    pending = "pending"
    in_progress = "in_progress"
    done = "done"


class Priority(StrEnum):
    low = "low"
    medium = "medium"
    high = "high"


class TemplateCategory(StrEnum):
    lead_gen = "lead_gen"
    booking = "booking"
    ecom = "ecom"
    custom = "custom"
