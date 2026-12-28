# TaskOps — Full-Stack Task Tracker with Automated DevSecOps CI/CD

**TaskOps** is a 3-tier task and project management web application built with **React**, **Go**, and **PostgreSQL**, powered by an end-to-end **GitHub Actions DevSecOps CI/CD pipeline** that enforces automated code quality, security scanning, hardened multi-stage containers, and zero-touch deployment to **AWS EC2**.

```text
Browser  ──▶  Frontend (React + Nginx :4173)  ──/api──▶  Backend (Go + Gin :8080)  ──▶  PostgreSQL 16 (:5432)
```

---

## Live Application Preview

![TaskOps Dashboard Preview](./project%20images/web%20look.png)

*TaskOps Command Center — real-time sprint completion, live task queue, workload distribution, and workspace management.*

---

## Key Highlights

- **3-Tier Containerized Stack:** React 18 frontend served by hardened Nginx (`nginx:1.27-alpine`), Go REST API backend (multi-stage static binary on `alpine`), and PostgreSQL 16 with automatic schema & seed initialization.
- **Shift-Left DevSecOps Pipeline:** Every push runs **6 parallel security & quality gates** before any image is built, pushed, or deployed.
- **Modular Reusable Workflows:** Each stage lives in its own `.github/workflows/*.yml` file (`workflow_call`), orchestrated by `devsecops.yml`.
- **Automated Continuous Deployment (CD):** Self-hosted GitHub Actions runner on **AWS EC2** automatically pulls the latest images and updates running containers with Docker Compose.

---

## DevSecOps CI/CD Architecture

![TaskOps Automated DevSecOps CI/CD Architecture](./project%20images/taskops_linkedin_architecture_v2_1798347791545.jpg)

All workflows are orchestrated by [`.github/workflows/devsecops.yml`](.github/workflows/devsecops.yml):

```text
git push
   │
   ▼
DevSecOps Orchestrator (.github/workflows/devsecops.yml)
   ├── 1. Linting             (.github/workflows/linter.yml)               → ESLint + go vet
   ├── 2. Secret Scanning     (.github/workflows/gitleaks-secret-scan.yml) → Gitleaks + SARIF report
   ├── 3. Unit Tests          (.github/workflows/code-test.yml)            → Vitest + go test
   ├── 4. Dependency Audit    (.github/workflows/dependency-audit.yml)     → npm audit + govulncheck → Artifact
   ├── 5. Container Security  (.github/workflows/docker-security-scan.yml) → Hadolint + Trivy → Artifacts
   └── 6. SAST Analysis       (.github/workflows/sonarqube-sast-scan.yml)  → SonarQube Scanner
   │
   ▼ (all 6 gates must pass)
Docker Build & Push (.github/workflows/docker-push.yml)
   └── Matrix build & push [frontend, backend] → Docker Hub
   │
   ▼ (after images are pushed)
CD Deploy (.github/workflows/deploy.yml)
   └── Self-Hosted Runner (AWS EC2) → docker compose pull && docker compose up -d
```

---

## Tech Stack

| Layer        | Technology                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| Frontend     | React 18, Vite, Tailwind CSS, TanStack Query, Vitest, Nginx (Multi-stage)  |
| Backend      | Go, Gin, `lib/pq` (Multi-stage non-root Alpine Docker build)               |
| Database     | PostgreSQL 16 Alpine                                                       |
| CI/CD        | GitHub Actions (Reusable Workflows, Matrix Builds, Artifacts)              |
| DevSecOps    | ESLint, `go vet`, Gitleaks, `npm audit`, `govulncheck`, Hadolint, Trivy, SonarQube |
| Hosting / CD | Docker, Docker Compose, AWS EC2 (Self-Hosted Runner)                       |

---

## Quick Start (Run Locally)

### Prerequisites
- **Docker** and **Docker Compose** installed on your machine (no local Node, Go, or Postgres required).

### 1. Clone the repository
```bash
git clone https://github.com/FazalHamzaKhan12/taskops.git
cd taskops
```

### 2. Create your `.env` file
```bash
cp .env.example .env
```

### 3. Build and start the app
```bash
docker compose up --build
```

Or using `Makefile`:
```bash
make up      # creates .env if missing, builds, and starts all services
make logs    # follow container logs
make down    # stop containers
make reset   # wipe database volume and start fresh
```

### Local Service URLs

| Service    | URL / Port                     | Description                              |
| ---------- | ------------------------------ | ---------------------------------------- |
| Frontend   | `http://localhost:8080`        | TaskOps React UI (proxies `/api` to Go)  |
| Backend    | `http://localhost:8081/health` | Go REST API health endpoint              |
| PostgreSQL | `localhost:5432`               | Database (auto-seeded via `init/postgres`) |

---

## Complete Beginner's Setup Guide (CI/CD + DevSecOps)

If you forked or cloned this project and want the **entire DevSecOps + CD pipeline** working from scratch, follow these 5 steps in order.

### What You Need Before Starting
1. A **GitHub** account (with this repo)
2. A **Docker Hub** account ([hub.docker.com](https://hub.docker.com))
3. An **AWS EC2** Ubuntu instance (free-tier `t2.micro` / `t3.micro` works using the swap step below; `t3.medium` recommended for faster SonarQube)

---

### Step 1: Set Up Docker Hub & Personal Access Token (PAT)

1. Log in to [Docker Hub](https://hub.docker.com).
2. Go to **Account Settings → Personal access tokens → Generate new token**.
3. Give it a name (e.g. `taskops-github-actions`) and select **Read & Write** permissions *(important: Read-Only will fail with `401 insufficient scopes`)*.
4. Copy the generated token — you will save it as `DOCKERHUB_TOKEN` in Step 3.
5. Update the two `image:` lines in [`docker-compose.yml`](docker-compose.yml) to use **your** Docker Hub username:
   ```yaml
   backend:
     image: <your-dockerhub-username>/backend-taskops:${IMAGE_TAG:-latest}

   frontend:
     image: <your-dockerhub-username>/frontend-taskops:${IMAGE_TAG:-latest}
   ```

---

### Step 2: Set Up SonarQube Server (on AWS EC2)

SSH into your Ubuntu EC2 instance and run the following commands:

#### 2.1 Install Docker (if not installed)
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
newgrp docker
```

#### 2.2 Add Swap Memory (Required on Free-Tier 1 GB EC2)
SonarQube's Elasticsearch requires 2–4 GB of memory. On a 1 GB free-tier instance (`t2.micro` / `t3.micro`), add a 4 GB swapfile so it doesn't crash with exit code `137` (Out of Memory):
```bash
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```

#### 2.3 Increase `vm.max_map_count` (Required by Elasticsearch)
```bash
sudo sysctl -w vm.max_map_count=262144
echo "vm.max_map_count=262144" | sudo tee -a /etc/sysctl.conf
```

#### 2.4 Start SonarQube Container
```bash
docker run -d --name SonarQube-Server -p 9000:9000 --restart unless-stopped sonarqube:community
```

#### 2.5 Open Ports in AWS EC2 Security Group
In the **AWS Console → EC2 → Security Groups → Inbound rules**, allow:
- **Port `9000`** (TCP) — SonarQube UI & GitHub Actions scanner access
- **Port `8080`** (TCP) — Live TaskOps Frontend app

#### 2.6 Create Project & Token in SonarQube
1. Open `http://<YOUR_EC2_PUBLIC_IP>:9000` in your browser (wait ~1–2 minutes on first startup).
2. Log in with default credentials: **`admin` / `admin`**, then set a new password.
3. Click **Create a local project**:
   - **Project display name:** `Task Management`
   - **Project key:** `taskops` *(must match `sonar.projectKey=taskops` in [`sonar-project.properties`](sonar-project.properties))*
4. Choose **Use the global setting** → **Create project** → **Locally** → **Generate a token**.
5. Copy the generated token (save it as `SONAR_TOKEN` in Step 3).

---

### Step 3: Add GitHub Secrets & Variables

In your GitHub repository, go to:
**Settings → Secrets and variables → Actions**

#### Repository Secrets (**Secrets** tab → *New repository secret*)

| Secret Name       | Value / Example                                      | Used By                                      |
| ----------------- | ---------------------------------------------------- | -------------------------------------------- |
| `DOCKERHUB_TOKEN` | Your Docker Hub **Read & Write** Personal Access Token | `docker-push.yml`, `deploy.yml`              |
| `SONAR_TOKEN`     | The token generated in SonarQube (Step 2.6)          | `sonarqube-sast-scan.yml`                    |
| `SONAR_HOST_URL`  | `http://<YOUR_EC2_PUBLIC_IP>:9000` *(no trailing `/`)* | `sonarqube-sast-scan.yml`                  |

#### Repository Variables (**Variables** tab → *New repository variable*)

| Variable Name        | Value / Example          | Used By                                               |
| -------------------- | ------------------------ | ----------------------------------------------------- |
| `DOCKERHUB_USERNAME` | Your Docker Hub username (lowercase, e.g. `fazalhamzakhan`) | `docker-security-scan.yml`, `docker-push.yml`, `deploy.yml` |

> **Why Secrets vs Variables?**
> - **Secrets** are encrypted and masked (`***`) in GitHub Actions logs — always use Secrets for tokens, passwords, and private URLs.
> - **Variables** are non-sensitive config values (like your public Docker Hub username) that stay readable in logs.

---

### Step 4: Set Up the Self-Hosted Runner on AWS EC2 (For CD)

The `deploy.yml` workflow runs on `runs-on: self-hosted` so GitHub Actions can deploy directly to your EC2 server.

1. In your GitHub repo, go to **Settings → Actions → Runners → New self-hosted runner**.
2. Select **Linux** and **x64**.
3. SSH into your EC2 server and run the **Download** and **Configure** commands GitHub shows you (accept the default labels including `self-hosted`).
4. Install and start the runner as a **background service** so it stays online even after you close SSH:
   ```bash
   sudo ./svc.sh install
   sudo ./svc.sh start
   sudo ./svc.sh status
   ```
5. Verify in GitHub **Settings → Actions → Runners** that your runner shows **Idle** (green).

---

### Step 5: Trigger & Verify the Pipeline

1. Make sure [`devsecops.yml`](.github/workflows/devsecops.yml) is listening to your target branch (e.g. `main`):
   ```yaml
   on:
     push:
       branches:
         - main
   ```
2. Push any commit to that branch:
   ```bash
   git push origin main
   ```
3. Open the **Actions** tab on GitHub to watch:
   - All **6 DevSecOps gates** run in parallel.
   - Once all 6 pass, **`docker-build`** builds and pushes `frontend-taskops:latest` and `backend-taskops:latest` to Docker Hub.
   - **`deploy`** triggers your EC2 self-hosted runner, copies `.env.example` → `.env`, pulls the new images, and runs `docker compose up -d`.
4. Scroll to the bottom of the workflow **Summary** page to download your security scan reports under **Artifacts**:
   - `gitleaks-results.sarif`
   - `dependency-audit-reports` (`frontend-report.txt` & `backend-report.txt`)
   - `Trivy-scan-frontend-reports` & `Trivy-scan-backend-reports`
5. Open your live app at:
   ```text
   http://<YOUR_EC2_PUBLIC_IP>:8080
   ```

---

## Project Structure

```text
taskops/
├── .github/workflows/
│   ├── devsecops.yml              # Main orchestrator (runs all 6 gates → build → deploy)
│   ├── linter.yml                 # ESLint (frontend) + go vet (backend)
│   ├── gitleaks-secret-scan.yml   # Secret scanning across full git history
│   ├── code-test.yml              # Vitest + go test
│   ├── dependency-audit.yml       # npm audit + govulncheck (uploads combined report)
│   ├── docker-security-scan.yml   # Hadolint + Trivy container scanning (matrix)
│   ├── sonarqube-sast-scan.yml    # SonarQube static analysis
│   ├── docker-push.yml            # Matrix Docker build & push to Docker Hub
│   └── deploy.yml                 # Self-hosted EC2 deployment via Docker Compose
├── frontend/                      # React 18 + Vite + Tailwind + Nginx Dockerfile
├── backend/                       # Go + Gin API + multi-stage Alpine Dockerfile
├── init/postgres/                 # Database schema & seed SQL scripts
├── project images/                # Architecture diagram & live UI screenshots
├── docker-compose.yml             # Full 3-tier stack definition
├── sonar-project.properties       # SonarQube project configuration
├── .env.example                   # Environment variable template
└── Makefile                       # Local helper commands
```

---

## API Reference

| Method   | Endpoint                     | Description                    |
| -------- | ---------------------------- | ------------------------------ |
| `GET`    | `/health`                    | Backend health check           |
| `GET`    | `/projects`                  | List all projects              |
| `GET`    | `/projects/:id/tasks`        | List tasks for a project       |
| `POST`   | `/projects/:id/tasks`        | Create a new task              |
| `PATCH`  | `/tasks/:id`                 | Update task status/details     |
| `DELETE` | `/tasks/:id`                 | Delete a task                  |
| `GET`    | `/search?q=...&project_id=1` | Search tasks                   |

---

## Troubleshooting (Common Beginner Issues)

| Problem | Cause & Fix |
| ------- | ----------- |
| **SonarQube exits immediately (`exit code 137`)** | Out of RAM on a 1 GB EC2 instance. Add the 4 GB swapfile and `vm.max_map_count=262144` from Step 2. |
| **`401 Unauthorized: access token has insufficient scopes`** | Your `DOCKERHUB_TOKEN` is Read-Only. Generate a new **Read & Write** token on Docker Hub and update the GitHub Secret. |
| **Deploy job stuck on `Waiting for a runner to pick up this job...`** | Your EC2 self-hosted runner is offline. SSH into EC2 and run `sudo ./svc.sh start`. |
| **Frontend changes don't appear after deploy** | Check that the `image:` names in `docker-compose.yml` exactly match the `tags:` pushed in `docker-push.yml`. |
| **SonarQube fails with `You must define sonar.projectKey`** | Check [`sonar-project.properties`](sonar-project.properties) — keys are case-sensitive (`sonar.projectKey`, `sonar.sources`). |
