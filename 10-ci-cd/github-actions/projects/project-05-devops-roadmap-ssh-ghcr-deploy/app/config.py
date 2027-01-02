"""Environment-based configuration for DevOps Launchpad."""

import os

from dotenv import load_dotenv

load_dotenv()


class Config:
    """Application settings loaded from environment variables with safe defaults."""

    APP_NAME: str = os.getenv("APP_NAME", "DevOps Launchpad")
    APP_VERSION: str = os.getenv("APP_VERSION", "2.0.0")
    APP_ENV: str = os.getenv("APP_ENV", "development")
    DEPLOYMENT_STATUS: str = os.getenv("DEPLOYMENT_STATUS", "Running Locally")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    DEBUG: bool = os.getenv("FLASK_DEBUG", "false").lower() == "true"
