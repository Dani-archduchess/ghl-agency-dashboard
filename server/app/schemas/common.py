from enum import StrEnum


class ClientStatus(StrEnum):
    onboarding = "onboarding"
    active = "active"
    paused = "paused"


class FunnelStatus(StrEnum):
    draft = "draft"
    active = "active"
    paused = "paused"
    complete = "complete"


class StepStatus(StrEnum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"
    failed = "failed"


class CompletedBy(StrEnum):
    agent = "agent"
    human = "human"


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
    product_launch = "product_launch"
    custom = "custom"
