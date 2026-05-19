from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/ghl_dashboard"
    hermes_api_key: str = "hermes-internal-key-abc123"
    hermes_api_port: int = 3001
    ghl_api_key: str = ""
    ghl_api_url: str = "https://rest.gohighlevel.com/v2"
    ghl_agency_id: str = ""
    playwright_headless: bool = True
    ghl_username: str = ""
    ghl_password: str = ""
    dashboard_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file="../.env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
