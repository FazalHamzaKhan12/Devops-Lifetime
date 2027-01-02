"""Pydantic request and response models for the Task Manager API."""

from datetime import datetime

from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    """Payload for creating a new task."""

    title: str = Field(..., min_length=1, max_length=200, description="Short task title")
    description: str | None = Field(
        default=None,
        max_length=1000,
        description="Optional detailed task description",
    )
    completed: bool = Field(default=False, description="Completion status")


class Task(TaskCreate):
    """Full task representation returned by the API."""

    id: int = Field(..., description="Unique task identifier")
    created_at: datetime = Field(..., description="UTC timestamp when the task was created")


class RootResponse(BaseModel):
    """Response model for the root endpoint."""

    message: str
    version: str
    docs: str
    health: str


class HealthResponse(BaseModel):
    """Response model for the health check endpoint."""

    status: str


class DeleteResponse(BaseModel):
    """Response model returned when a task is deleted."""

    message: str
    task_id: int
