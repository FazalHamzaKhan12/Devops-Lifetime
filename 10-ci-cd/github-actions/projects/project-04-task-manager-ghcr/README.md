# Task Manager REST API

A production-style, beginner-friendly REST API built with **Python** and **FastAPI** for practicing **Docker** and **GitHub Actions**.

It uses a clean, thread-safe in-memory store (`app/storage.py`) so you can run, test, lint, and containerize the service locally without needing an external database.

## CI/CD & Docker Architecture

![Task Manager REST API — CI/CD & Docker Architecture](docs/architecture.jpg)

1. **GitHub Trigger**: A `push` or `pull_request` to `main` triggers the pipeline.
2. **CI Quality Gate (`python-testing`)**: Runs on `ubuntu-latest` with Python 3.12 and pip caching, enforcing **Ruff** linting/formatting and **pytest** unit tests.
3. **CD Container Build & Push (`docker-build-process`)**: Runs only after `python-testing` passes (`needs: [python-testing]`), authenticates to **GHCR (`ghcr.io`)** using `GITHUB_TOKEN`, lowercases the repository name, and pushes `:latest` on `push` events.
4. **Runtime Container**: Runs the FastAPI service on port `8000` as a dedicated non-root user (`appuser`) with a built-in container `HEALTHCHECK`.

## Project Structure

```text
.
├── app/
│   ├── __init__.py
│   ├── main.py            # FastAPI app and REST endpoints
│   ├── models.py          # Pydantic request/response schemas
│   └── storage.py         # Thread-safe in-memory task store
├── docs/
│   └── architecture.jpg   # CI/CD & Docker architecture diagram
├── tests/
│   ├── __init__.py
│   └── test_api.py        # pytest unit tests
├── .dockerignore          # Excludes local/dev files from Docker build context
├── .gitignore             # Excludes caches, venvs, and editor files from Git
├── Dockerfile             # Production-style slim image running as non-root user
├── docker-compose.yml     # Local container orchestration
├── pyproject.toml         # Ruff and pytest configuration
├── requirements.txt       # Production runtime dependencies
├── requirements-dev.txt   # Local development, testing, and linting dependencies
└── README.md
```

## API Endpoints

| Method | Path | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/` | API welcome message and helpful links | `200 OK` |
| `GET` | `/health` | Health check endpoint for probes | `200 OK` |
| `GET` | `/tasks` | List all tasks | `200 OK` |
| `POST` | `/tasks` | Create a new task | `201 Created` |
| `DELETE` | `/tasks/{task_id}` | Delete a task by ID | `200 OK` (`404` if missing) |

Once running, interactive API documentation is available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## Local Setup (Without Docker)

### Prerequisites
- Python 3.12+

### 1. Create and activate a virtual environment

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

Install development dependencies (which also includes `requirements.txt`):
```bash
pip install -r requirements-dev.txt
```

### 3. Run the API locally

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify it is running:
```bash
curl http://localhost:8000/health
```

### Example API Calls

Create a task:
```bash
curl -X POST http://localhost:8000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Build Docker image", "description": "Verify non-root user"}'
```

List tasks:
```bash
curl http://localhost:8000/tasks
```

Delete a task:
```bash
curl -X DELETE http://localhost:8000/tasks/1
```

---

## Testing and Linting

### Run unit tests with pytest

```bash
pytest
```

### Run Ruff linter and format check

```bash
ruff check .
ruff format --check .
```

To auto-fix lint issues or format files locally:
```bash
ruff check --fix .
ruff format .
```

---

## Running with Docker

### Option 1: Docker CLI

Build the image:
```bash
docker build -t task-manager-api:latest .
```

Run the container:
```bash
docker run --rm -p 8000:8000 --name task-manager-api task-manager-api:latest
```

Verify the container runs as a non-root user (`appuser`):
```bash
docker exec task-manager-api whoami
```

### Option 2: Docker Compose

Build and start in the foreground:
```bash
docker compose up --build
```

Run in detached mode (background):
```bash
docker compose up --build -d
```

Stop and remove containers:
```bash
docker compose down
```

---

## Building Your Own GitHub Actions Workflow (`.yml`)

If you want to build or customize a GitHub Actions CI/CD `.yml` file for this project (for example, in `.github/workflows/docker-publish.yml`), here is the step-by-step checklist of what to configure:

### 1. Choose Triggers (`on`)
- Trigger on both `push` and `pull_request` targeting `main`.
- Running CI on pull requests catches lint and test failures before merging, while pushing images only on `push` prevents unmerged PRs from overwriting your `latest` tag.

### 2. Define Registry Environment Variables (`env`)
- Set `REGISTRY: ghcr.io` to publish to **GitHub Container Registry (GHCR)**.
- **Important GHCR gotcha**: GHCR requires image names to be **all lowercase**. If your GitHub username or repository name contains uppercase letters, lowercase `GITHUB_REPOSITORY` in a shell step (e.g., `${GITHUB_REPOSITORY,,}`) before tagging/pushing.

### 3. Add Job 1: CI Quality Gate (`python-testing`)
Run this job on `ubuntu-latest` with the following steps:
1. **Checkout code** (`actions/checkout@v4`).
2. **Set up Python 3.12** (`actions/setup-python`) with `cache: "pip"` to speed up repeat runs.
3. **Install dependencies**: `pip install -r requirements-dev.txt` (this automatically pulls in `requirements.txt` as well).
4. **Lint & format check**:
   - `ruff check .`
   - `ruff format --check .`
5. **Run unit tests**:
   - `pytest`

### 4. Add Job 2: Docker Build & Push (`docker-build-process`)
1. **Gate on CI**: Add `needs: [python-testing]` so broken code is never built or published.
2. **Set least-privilege permissions**:
   - `contents: read` (to checkout the repo)
   - `packages: write` (to push images to GHCR)
3. **Authenticate to GHCR**: Use `docker/login-action` with `registry: ghcr.io`, `username: ${{ github.actor }}`, and `password: ${{ secrets.GITHUB_TOKEN }}` — no external Docker Hub credentials required.
4. **Build and push safely**: Use `docker/build-push-action` with `context: .` and guard the push with `if: github.event_name == 'push'` (or `push: ${{ github.event_name == 'push' }}` if you also want PRs to verify the `Dockerfile` builds without pushing).
5. **Tagging**: Publish `ghcr.io/<owner>/<repo>:latest` (and optionally also tag with `${{ github.sha }}` for immutable rollback tags).

### 5. Verify Repository Package Settings
- In your GitHub repo: **Settings → Actions → General → Workflow permissions**, ensure workflows have read/write permissions (or rely on the explicit `permissions:` block in the job).
- After the first push to `main`, check the **Packages** tab on your GitHub profile/repo and pull your image locally:
  ```bash
  docker pull ghcr.io/<your-username>/<your-repo>:latest
  docker run --rm -p 8000:8000 ghcr.io/<your-username>/<your-repo>:latest
  ```
