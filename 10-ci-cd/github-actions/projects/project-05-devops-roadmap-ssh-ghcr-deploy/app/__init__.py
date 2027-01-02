"""Flask application factory for DevOps Launchpad."""

from flask import Flask, render_template

from app.config import Config
from app.routes import main_bp


def create_app(config_override: dict | None = None) -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__)
    app.config.from_object(Config)

    if config_override:
        app.config.update(config_override)

    app.register_blueprint(main_bp)
    register_error_handlers(app)

    return app


def register_error_handlers(app: Flask) -> None:
    """Register custom HTML error pages for 404 and 500 responses."""

    @app.errorhandler(404)
    def not_found_error(_error: Exception) -> tuple[str, int]:
        return render_template("errors/404.html"), 404

    @app.errorhandler(500)
    def internal_server_error(_error: Exception) -> tuple[str, int]:
        return render_template("errors/500.html"), 500
