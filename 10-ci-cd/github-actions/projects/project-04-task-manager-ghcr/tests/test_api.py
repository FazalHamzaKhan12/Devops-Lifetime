"""Unit tests for the Task Manager REST API endpoints."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.storage import task_store

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_task_store() -> Iterator[None]:
    """Ensure every test starts with a clean in-memory task store."""
    task_store.clear()
    yield
    task_store.clear()


def test_read_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to the Task Manager REST API",
        "version": "1.1.0",
        "docs": "/docs",
        "health": "/health",
    }


def test_health_check() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_list_tasks_empty() -> None:
    response = client.get("/tasks")
    assert response.status_code == 200
    assert response.json() == []


def test_create_task_and_list() -> None:
    payload = {
        "title": "Write Dockerfile",
        "description": "Use a slim Python base image with a non-root user",
    }
    create_response = client.post("/tasks", json=payload)
    assert create_response.status_code == 201

    created = create_response.json()
    assert created["id"] == 1
    assert created["title"] == payload["title"]
    assert created["description"] == payload["description"]
    assert created["completed"] is False
    assert "created_at" in created

    list_response = client.get("/tasks")
    assert list_response.status_code == 200
    tasks = list_response.json()
    assert len(tasks) == 1
    assert tasks[0]["id"] == 1
    assert tasks[0]["title"] == payload["title"]


def test_create_task_validation_error() -> None:
    response = client.post("/tasks", json={"title": ""})
    assert response.status_code == 422


def test_delete_task_success() -> None:
    create_response = client.post("/tasks", json={"title": "Temporary task"})
    task_id = create_response.json()["id"]

    delete_response = client.delete(f"/tasks/{task_id}")
    assert delete_response.status_code == 200
    assert delete_response.json() == {
        "message": "Task deleted successfully",
        "task_id": task_id,
    }

    list_response = client.get("/tasks")
    assert list_response.status_code == 200
    assert list_response.json() == []


def test_delete_task_not_found() -> None:
    response = client.delete("/tasks/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Task with id 999 not found"}
