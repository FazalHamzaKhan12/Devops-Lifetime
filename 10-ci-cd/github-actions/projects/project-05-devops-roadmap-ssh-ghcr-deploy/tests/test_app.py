"""Unit tests for DevOps Launchpad routes and error handling."""

from flask.testing import FlaskClient


def test_home_page_returns_200(client: FlaskClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert b"DevOps Launchpad" in response.data
    assert b"Building, Automating and Deploying with DevOps" in response.data
    assert b"Docker" in response.data
    assert b"Kubernetes" in response.data


def test_about_page_returns_200(client: FlaskClient) -> None:
    response = client.get("/about")
    assert response.status_code == 200
    assert b"Purpose of DevOps Launchpad" in response.data
    assert b"Learning Objectives" in response.data


def test_health_endpoint_returns_200(client: FlaskClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200


def test_health_endpoint_returns_expected_json(client: FlaskClient) -> None:
    response = client.get("/health")
    assert response.is_json
    assert response.get_json() == {
        "status": "healthy",
        "app": "DevOps Launchpad",
        "version": "1.0.0-test",
        "environment": "test",
        "deployment_status": "Testing",
    }


def test_pipeline_api_returns_expected_stages(client: FlaskClient) -> None:
    response = client.get("/api/pipeline")
    assert response.status_code == 200
    assert response.is_json
    data = response.get_json()
    assert data["workflow"] == "CI-CD-Full-DEPLOYMENT"
    assert len(data["stages"]) == 4


def test_invalid_route_returns_404(client: FlaskClient) -> None:
    response = client.get("/this-route-does-not-exist")
    assert response.status_code == 404
    assert b"Page Not Found" in response.data
