"""FastAPI entrypoint and REST endpoints for the Task Manager API."""

from fastapi import FastAPI, HTTPException, status

from app.models import DeleteResponse, HealthResponse, RootResponse, Task, TaskCreate
from app.storage import task_store

API_VERSION = "1.1.0"

app = FastAPI(
    title="Task Manager REST API",
    description=(
        "A beginner-friendly, production-style FastAPI service for practicing Docker and CI."
    ),
    version=API_VERSION,
)


@app.get("/", response_model=RootResponse, tags=["General"])
def read_root() -> RootResponse:
    """Return basic API metadata and helpful links."""
    return RootResponse(
        message="Welcome to the Task Manager REST API",
        version=API_VERSION,
        docs="/docs",
        health="/health",
    )


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    """Return service health status for readiness and liveness probes."""
    return HealthResponse(status="healthy")


@app.get("/tasks", response_model=list[Task], tags=["Tasks"])
def list_tasks() -> list[Task]:
    """Retrieve all tasks."""
    return task_store.list_tasks()


@app.post(
    "/tasks",
    response_model=Task,
    status_code=status.HTTP_201_CREATED,
    tags=["Tasks"],
)
def create_task(payload: TaskCreate) -> Task:
    """Create a new task."""
    return task_store.create_task(payload)


@app.delete("/tasks/{task_id}", response_model=DeleteResponse, tags=["Tasks"])
def delete_task(task_id: int) -> DeleteResponse:
    """Delete an existing task by its ID."""
    deleted = task_store.delete_task(task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    return DeleteResponse(message="Task deleted successfully", task_id=task_id)
