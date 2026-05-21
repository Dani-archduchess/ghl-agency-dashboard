from typing import Any

import httpx

from app.core.config import settings


class GHLAPIError(RuntimeError):
    pass


class APINotSupportedError(GHLAPIError):
    pass


class GHLAPIClient:
    def __init__(self) -> None:
        self.base_url = settings.ghl_api_url.rstrip("/")
        self.api_key = settings.ghl_api_key

    @property
    def configured(self) -> bool:
        return bool(self.api_key and not self.api_key.startswith("your_"))

    async def create_funnel(self, subaccount_id: str, config: dict[str, Any]) -> dict[str, Any]:
        if not self.configured:
            raise APINotSupportedError("GHL API key is not configured")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                f"{self.base_url}/funnels",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={"locationId": subaccount_id, **config},
            )
        if response.status_code == 404:
            raise APINotSupportedError("Funnels endpoint is not available for this account")
        if response.is_error:
            raise GHLAPIError(response.text)
        data = response.json()
        return {"id": data.get("id") or data.get("funnelId"), "raw": data}

    async def update_funnel_step(self, ghl_funnel_id: str, step_id: str, updates: dict[str, Any]) -> None:
        if not self.configured:
            raise APINotSupportedError("GHL API key is not configured")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.patch(
                f"{self.base_url}/funnels/{ghl_funnel_id}/steps/{step_id}",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json=updates,
            )
        if response.status_code in {404, 405}:
            raise APINotSupportedError("Step updates are not supported by GHL API")
        if response.is_error:
            raise GHLAPIError(response.text)

    async def funnel_analytics(self, ghl_funnel_id: str) -> dict[str, Any]:
        if not self.configured:
            raise APINotSupportedError("GHL API key is not configured")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(
                f"{self.base_url}/funnels/{ghl_funnel_id}/analytics",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
            )
        if response.status_code in {404, 405}:
            raise APINotSupportedError("Funnel analytics endpoint is not available for this account")
        if response.is_error:
            raise GHLAPIError(response.text)
        return response.json()

    async def health(self) -> bool:
        return self.configured
