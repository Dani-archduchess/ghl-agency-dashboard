from typing import Any

from app.services.ghl.api_client import APINotSupportedError, GHLAPIClient, GHLAPIError
from app.services.ghl.playwright_client import PlaywrightClient


class HybridGHLIntegration:
    def __init__(self) -> None:
        self.api = GHLAPIClient()
        self.playwright = PlaywrightClient()

    async def create_funnel(self, subaccount_id: str, config: dict[str, Any]) -> dict[str, Any]:
        try:
            return await self.api.create_funnel(subaccount_id, config)
        except APINotSupportedError:
            return await self.playwright.create_funnel(subaccount_id, config)

    async def update_funnel_step(self, ghl_funnel_id: str | None, step_id: str, updates: dict[str, Any]) -> None:
        if not ghl_funnel_id:
            return
        try:
            await self.api.update_funnel_step(ghl_funnel_id, step_id, updates)
        except APINotSupportedError:
            await self.playwright.update_funnel_step(ghl_funnel_id, step_id, updates)

    async def funnel_analytics(self, ghl_funnel_id: str | None) -> dict[str, Any] | None:
        if not ghl_funnel_id:
            return None
        try:
            return await self.api.funnel_analytics(ghl_funnel_id)
        except GHLAPIError:
            return None

    async def health(self) -> bool:
        return await self.api.health()
