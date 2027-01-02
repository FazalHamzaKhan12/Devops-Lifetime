"""Shared pytest fixtures for DevOps Launchpad."""

from collections.abc import Iterator

from flask.testing import FlaskClient
import pytest

from app import create_app


@pytest.fixture
def client() -> Iterator[FlaskClient]:
    """Provide a Flask test client with deterministic test configuration."""
    app = create_app(
        config_override={
            "TESTING": True,
            "APP_NAME": "DevOps Launchpad",
            "APP_VERSION": "1.0.0-test",
            "APP_ENV": "test",
            "DEPLOYMENT_STATUS": "Testing",
        }
    )
    with app.test_client() as test_client:
        yield test_client
