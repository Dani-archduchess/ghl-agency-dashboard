from typing import Any

from app.models.base import new_id


class PlaywrightClient:
    async def create_funnel(self, subaccount_id: str, config: dict[str, Any]) -> dict[str, Any]:
        # Placeholder for recorded SOP scripts. Returning a deterministic local ID keeps development runnable.
        return {"id": new_id("ghl_pw"), "subaccountId": subaccount_id, "raw": {"source": "playwright", "config": config}}

    async def update_funnel_step(self, ghl_funnel_id: str, step_id: str, updates: dict[str, Any]) -> None:
        return None
