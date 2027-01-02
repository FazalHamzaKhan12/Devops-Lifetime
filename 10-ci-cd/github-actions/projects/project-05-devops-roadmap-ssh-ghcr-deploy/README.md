# DevOps Launchpad

**DevOps Launchpad** is a hands-on DevOps learning project built with Python and Flask. It serves as a clean, responsive developer portfolio and deployment dashboard designed to be containerized with Docker and deployed to an AWS EC2 Ubuntu server using GitHub Actions and GitHub Container Registry (GHCR).

---

## Application Preview

![DevOps Launchpad Web Interface](docs/app-screenshot.jpg)

---

## CI/CD Architecture

![DevOps Launchpad End-to-End CI/CD Architecture](docs/ci-cd-architecture.jpg)

When code is pushed to `main`, GitHub Actions runs three sequential jobs controlled by `needs`:

1. **`python-test` (CI):** Checks out the repository, sets up Python 3.12, installs dependencies, runs `ruff check .` and `ruff format --check .`, and executes `pytest`.
2. **`build-push` (Build & Publish):** Runs after `python-test` passes, authenticates to GHCR with `GITHUB_TOKEN`, builds the Docker image, and pushes both `:latest` and commit-SHA tags to GHCR on push events.
3. **`deploy-setup` (CD):** Runs on push events after `build-push` succeeds, connects to the Ubuntu EC2 server over SSH using GitHub repository secrets, navigates to `/home/ubuntu/devops-launchpad`, pulls the published image from GHCR (`docker compose pull`), and starts the container with `docker compose up -d --no-build`.

---

## Technology Stack

- **Backend:** Python 3.12, Flask 3, Gunicorn (production WSGI server), python-dotenv
- **Frontend:** HTML5, CSS3, Bootstrap 5, Bootstrap Icons, Jinja2 templates
- **Testing & Linting:** pytest, Ruff
- **Containerization:** Docker (multi-stage slim image, non-root user), Docker Compose v2

---

## Project Structure

```text
devops-launchpad/
├── app/
│   ├── __init__.py            # Flask application factory & 404/500 error handlers
│   ├── config.py              # Environment variable configuration
│   ├── routes.py              # Routes: /, /about, /health
│   ├── static/
│   │   └── css/
│   │       └── style.css      # Custom CSS3 styling
│   └── templates/
│       ├── base.html          # Shared base layout (navbar, footer, Bootstrap 5)
│       ├── index.html         # Home page (hero, DevOps tech cards, deployment info)
│       ├── about.html         # About page (purpose & learning objectives)
│       └── errors/
│           ├── 404.html       # Custom 404 Not Found page
│           └── 500.html       # Custom 500 Internal Server Error page
├── tests/
│   ├── __init__.py
│   ├── conftest.py            # Shared pytest test client fixture
│   └── test_app.py            # Route, health JSON, and 404 tests
├── wsgi.py                    # WSGI entry point for Gunicorn and local runs
├── Dockerfile                 # Production multi-stage Dockerfile (non-root user)
├── .dockerignore              # Excludes dev/test files from Docker build context
├── docker-compose.yml         # Local & EC2 container configuration
├── .env.example               # Safe placeholder environment variables
├── .gitignore
├── pyproject.toml             # Ruff and pytest configuration
├── requirements.txt           # Production Python dependencies
├── requirements-dev.txt       # Development dependencies (pytest, Ruff)
└── README.md
```

---

## Local Setup

### 1. Clone or Navigate into the Repository

```bash
cd devops-launchpad
```

### 2. Create Your `.env` File

Copy the example environment file:

```bash
cp .env.example .env
```

> Never commit your `.env` file or place passwords, tokens, SSH keys, or AWS credentials into the repository.

### 3. Create a Virtual Environment and Install Dependencies

**Linux / macOS:**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
```

**Windows (PowerShell):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
```

---

## Running Flask Locally

Start the development server using `wsgi.py`:

```bash
python wsgi.py
```

Or run with the Flask CLI:

```bash
flask --app wsgi:app run --host 0.0.0.0 --port 8000 --debug
```

Open your browser and visit:

- Home page: `http://localhost:8000/`
- About page: `http://localhost:8000/about`
- Health endpoint: `http://localhost:8000/health`

---

## Running Tests

Run the `pytest` suite:

```bash
pytest
```

This verifies:
- `GET /` returns HTTP `200` with expected content.
- `GET /about` returns HTTP `200`.
- `GET /health` returns HTTP `200` and the expected JSON payload.
- Unknown routes return HTTP `404` with the custom error page.

---

## Running Ruff (Linting & Formatting)

Check for lint issues and formatting consistency:

```bash
# Run linter checks
ruff check .

# Check code formatting without modifying files
ruff format --check .
```

To automatically format code:

```bash
ruff format .
```

---

## Building the Docker Image

Build the production image directly with Docker:

```bash
docker build -t devops-launchpad:local .
```

Run the container standalone:

```bash
docker run --rm -p 8000:8000 --env-file .env devops-launchpad:local
```

Verify the container runs as the non-root user (`appuser`):

```bash
docker run --rm devops-launchpad:local whoami
```

---

## Running with Docker Compose

Build and start the application in detached mode:

```bash
docker compose up --build -d
```

The website is now accessible at **`http://localhost:8000`**.

View logs:

```bash
docker compose logs -f web
```

Stop and remove the container:

```bash
docker compose down
```

---

## Checking Application Health

### 1. Direct HTTP Check

```bash
curl http://localhost:8000/health
```

Expected JSON response (`200 OK`):

```json
{
  "app": "DevOps Launchpad",
  "deployment_status": "Running Locally",
  "environment": "development",
  "status": "healthy",
  "version": "1.0.0"
}
```

### 2. Docker Health Status

Wait ~10–30 seconds after starting the container, then check:

```bash
docker compose ps
```

The `STATUS` column should display `(healthy)`.

---

## Preparing an Ubuntu EC2 Server for Later Deployment

Complete these one-time setup steps on your Ubuntu EC2 instance (Ubuntu 22.04 LTS or 24.04 LTS) before wiring up your GitHub Actions CD pipeline.

### 1. Configure AWS EC2 Security Group

In the AWS Console, configure your EC2 Security Group inbound rules:
- **SSH (TCP 22):** Restricted to your personal IP (and later your deployment runner as needed).
- **Custom TCP (8000)** (or **HTTP 80 / HTTPS 443** if you place Nginx/Caddy in front): Open to the traffic sources that should reach your site.

### 2. Install Docker Engine and Docker Compose Plugin

SSH into your Ubuntu EC2 instance and run:

```bash
# Update packages and install prerequisites
sudo apt-get update
sudo apt-get install -y ca-certificates curl

# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the Docker apt repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine and Compose v2 plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Allow your `ubuntu` user to run Docker without `sudo`:

```bash
sudo usermod -aG docker "$USER"
```

Log out and SSH back in, then verify:

```bash
docker --version
docker compose version
```

### 3. Enable Automatic Restart After Server Reboot

Enable the Docker services via `systemd`:

```bash
sudo systemctl enable docker.service containerd.service
```

Combined with `restart: unless-stopped` in `docker-compose.yml`, your container will automatically start again after any EC2 reboot.

### 4. Authenticate with GitHub Container Registry (GHCR)

If your GHCR package is private, create a GitHub Personal Access Token (classic) with **only** the `read:packages` scope and log in on the EC2 server without storing the token in shell history:

```bash
read -rsp "Enter GitHub PAT (read:packages): " GHCR_TOKEN
echo ""
echo "$GHCR_TOKEN" | docker login ghcr.io -u <your-github-username> --password-stdin
unset GHCR_TOKEN
```

### 5. Create the Deployment Directory and Production `.env`

```bash
sudo mkdir -p /opt/devops-launchpad
sudo chown -R "$USER":"$USER" /opt/devops-launchpad
cd /opt/devops-launchpad
```

Place `docker-compose.yml` in `/opt/devops-launchpad` and create `/opt/devops-launchpad/.env`:

```dotenv
APP_NAME="DevOps Launchpad"
APP_VERSION=1.0.0
APP_ENV=production
DEPLOYMENT_STATUS="Live on AWS EC2"
HOST=0.0.0.0
PORT=8000
HOST_PORT=8000
FLASK_DEBUG=false
GUNICORN_WORKERS=2
GUNICORN_THREADS=2
IMAGE_NAME=ghcr.io/<your-github-username>/devops-launchpad:latest
```

Once you publish your image to GHCR, you can pull and start it on EC2 with:

```bash
cd /opt/devops-launchpad
docker compose pull
docker compose up -d --no-build
curl http://localhost:8000/health
```
