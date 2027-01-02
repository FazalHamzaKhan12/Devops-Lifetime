"""HTTP routes for DevOps Launchpad."""

from flask import Blueprint, Response, current_app, jsonify, render_template

main_bp = Blueprint("main", __name__)

DEVOPS_TECHNOLOGIES = [
    {
        "name": "Linux",
        "category": "Operating System",
        "group": "cloud",
        "icon": "bi-terminal-fill",
        "description": (
            "Server administration, shell scripting, systemd services, file permissions, "
            "and Ubuntu EC2 operations."
        ),
    },
    {
        "name": "Git and GitHub",
        "category": "Version Control",
        "group": "automation",
        "icon": "bi-git",
        "description": (
            "Branching workflows, pull requests, code reviews, release tagging, "
            "and package hosting with GHCR."
        ),
    },
    {
        "name": "Docker",
        "category": "Containerization",
        "group": "containers",
        "icon": "bi-box-seam-fill",
        "description": (
            "Reproducible multi-stage images, non-root containers, health checks, "
            "and Docker Compose orchestration."
        ),
    },
    {
        "name": "GitHub Actions",
        "category": "Automation",
        "group": "automation",
        "icon": "bi-lightning-charge-fill",
        "description": (
            "Automated testing, linting, container image builds, and continuous "
            "deployment pipelines."
        ),
    },
    {
        "name": "AWS",
        "category": "Cloud Platform",
        "group": "cloud",
        "icon": "bi-cloud-fill",
        "description": (
            "EC2 compute instances, security groups, networking basics, and reliable cloud hosting."
        ),
    },
    {
        "name": "Kubernetes",
        "category": "Orchestration",
        "group": "containers",
        "icon": "bi-diagram-3-fill",
        "description": (
            "Declarative workloads, rolling updates, self-healing pods, and scalable "
            "container clusters."
        ),
    },
    {
        "name": "CI/CD",
        "category": "Delivery Practices",
        "group": "automation",
        "icon": "bi-arrow-repeat",
        "description": (
            "Fast feedback loops, automated quality gates, immutable artifacts, "
            "and repeatable zero-surprise releases."
        ),
    },
    {
        "name": "Terraform",
        "category": "Infrastructure as Code",
        "group": "cloud",
        "icon": "bi-bricks",
        "description": (
            "Declarative cloud provisioning, remote state management, and reproducible "
            "AWS VPC and EC2 infrastructure."
        ),
    },
    {
        "name": "Observability",
        "category": "Monitoring & Logs",
        "group": "containers",
        "icon": "bi-graph-up-arrow",
        "description": (
            "Container health checks, live latency probes, centralized logs, and "
            "proactive uptime verification."
        ),
    },
]

PIPELINE_STAGES = [
    {
        "step": "01",
        "title": "Git Push to main",
        "tool": "GitHub",
        "icon": "bi-git",
        "detail": "Pushing code to main automatically triggers the CI-CD-Full-DEPLOYMENT workflow.",
    },
    {
        "step": "02",
        "title": "Lint, Format & Test",
        "tool": "Ruff + Pytest",
        "icon": "bi-shield-check",
        "detail": "Runs ruff check, ruff format --check, and the full pytest suite on Python 3.12.",
    },
    {
        "step": "03",
        "title": "Build & Push Image",
        "tool": "Docker + GHCR",
        "icon": "bi-box-seam",
        "detail": "Builds the production container image and publishes :latest to ghcr.io.",
    },
    {
        "step": "04",
        "title": "Auto-Deploy to EC2",
        "tool": "SSH + Compose",
        "icon": "bi-rocket-takeoff",
        "detail": "Connects to AWS EC2 via SSH, pulls the new image, and restarts containers live.",
    },
]


def _get_deployment_info() -> dict[str, str]:
    """Build deployment metadata dictionary from application configuration."""
    return {
        "app_name": current_app.config["APP_NAME"],
        "app_version": current_app.config["APP_VERSION"],
        "environment": current_app.config["APP_ENV"],
        "deployment_status": current_app.config["DEPLOYMENT_STATUS"],
        "health": "Healthy",
    }


@main_bp.route("/")
def home() -> str:
    """Render the DevOps Launchpad home page."""
    return render_template(
        "index.html",
        technologies=DEVOPS_TECHNOLOGIES,
        pipeline_stages=PIPELINE_STAGES,
        deployment=_get_deployment_info(),
    )


@main_bp.route("/about")
def about() -> str:
    """Render the About page explaining project purpose and learning goals."""
    return render_template(
        "about.html",
        deployment=_get_deployment_info(),
    )


@main_bp.route("/health")
def health() -> tuple[Response, int]:
    """Return JSON health status for Docker health checks and deployment verification."""
    payload = {
        "status": "healthy",
        "app": current_app.config["APP_NAME"],
        "version": current_app.config["APP_VERSION"],
        "environment": current_app.config["APP_ENV"],
        "deployment_status": current_app.config["DEPLOYMENT_STATUS"],
    }
    return jsonify(payload), 200


@main_bp.route("/api/pipeline")
def pipeline_api() -> tuple[Response, int]:
    """Return JSON metadata describing the active CI/CD deployment pipeline."""
    payload = {
        "app": current_app.config["APP_NAME"],
        "version": current_app.config["APP_VERSION"],
        "workflow": "CI-CD-Full-DEPLOYMENT",
        "stages": PIPELINE_STAGES,
    }
    return jsonify(payload), 200
