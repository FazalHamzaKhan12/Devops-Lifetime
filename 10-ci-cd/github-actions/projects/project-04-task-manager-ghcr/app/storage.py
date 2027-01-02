"""Simple thread-safe in-memory storage for tasks.

Designed for local learning and testing without requiring an external database.
"""

from datetime import UTC, datetime
from threading import Lock

from app.models import Task, TaskCreate


class TaskStore:
    """In-memory repository for managing Task objects."""

    def __init__(self) -> None:
        self._tasks: dict[int, Task] = {}
        self._next_id: int = 1
        self._lock = Lock()

    def list_tasks(self) -> list[Task]:
        """Return all stored tasks ordered by ID."""
        with self._lock:
            return list(self._tasks.values())

    def create_task(self, payload: TaskCreate) -> Task:
        """Create, store, and return a new task."""
        with self._lock:
            task = Task(
                id=self._next_id,
                title=payload.title,
                description=payload.description,
                completed=payload.completed,
                created_at=datetime.now(UTC),
            )
            self._tasks[task.id] = task
            self._next_id += 1
            return task

    def delete_task(self, task_id: int) -> bool:
        """Delete a task by ID. Returns True if deleted, False if not found."""
        with self._lock:
            return self._tasks.pop(task_id, None) is not None

    def clear(self) -> None:
        """Remove all tasks and reset the ID counter (useful for tests)."""
        with self._lock:
            self._tasks.clear()
            self._next_id = 1


task_store = TaskStore()
