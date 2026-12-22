"""Environment-backed configuration for the LoopBack Point API."""

from __future__ import annotations

import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Typed application settings with safe local defaults."""

    def __init__(self) -> None:
        self.env: str = os.getenv("LOOPBACK_ENV", "development").strip().lower()
        raw_db_path = os.getenv("LOOPBACK_DB_PATH", str(BASE_DIR / "data" / "loopback.db"))
        self.db_path: Path = Path(raw_db_path).resolve()

        raw_origins = os.getenv(
            "LOOPBACK_CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        )
        self.cors_origins: list[str] = [
            origin.strip().rstrip("/")
            for origin in raw_origins.split(",")
            if origin.strip()
        ]

        # Operator passcode is read from environment; default is strictly for local dev demos.
        self.operator_passcode: str = os.getenv("LOOPBACK_OPERATOR_PASSCODE", "loopback-demo-2026")
        if self.env == "production" and not os.getenv("LOOPBACK_OPERATOR_PASSCODE"):
            raise RuntimeError("LOOPBACK_OPERATOR_PASSCODE must be set in production.")

        # Ephemeral signing key per process if not configured in development.
        env_secret = os.getenv("LOOPBACK_TOKEN_SECRET", "").strip()
        if self.env == "production" and len(env_secret) < 32:
            raise RuntimeError("LOOPBACK_TOKEN_SECRET (>= 32 chars) must be set in production.")
        self.token_secret: str = env_secret if env_secret else secrets.token_urlsafe(32)

        try:
            self.token_ttl_seconds: int = max(300, int(os.getenv("LOOPBACK_TOKEN_TTL_SECONDS", "7200")))
        except ValueError:
            self.token_ttl_seconds = 7200


settings = Settings()
