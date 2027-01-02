# =============================================================================
# Stage 1: Builder - install production dependencies into a virtual environment
# =============================================================================
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build

RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt


# =============================================================================
# Stage 2: Runtime - minimal image running Gunicorn as a non-root user
# =============================================================================
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    HOST="0.0.0.0" \
    PORT="8000" \
    GUNICORN_WORKERS="2" \
    GUNICORN_THREADS="2"

WORKDIR /app

# Create a dedicated non-root user and group
RUN groupadd --gid 10001 appuser \
    && useradd --uid 10001 --gid appuser --shell /usr/sbin/nologin --create-home appuser

# Copy pre-installed virtual environment from builder stage
COPY --from=builder /opt/venv /opt/venv

# Copy only the application files needed at runtime
COPY --chown=appuser:appuser app ./app
COPY --chown=appuser:appuser wsgi.py ./wsgi.py

# Switch to non-root user
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import os, urllib.request; port = os.getenv('PORT', '8000'); urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=3)" || exit 1

# Start Flask with Gunicorn (exec ensures Gunicorn receives SIGTERM as PID 1)
CMD ["sh", "-c", "exec gunicorn --bind ${HOST:-0.0.0.0}:${PORT:-8000} --workers ${GUNICORN_WORKERS:-2} --threads ${GUNICORN_THREADS:-2} --access-logfile - --error-logfile - wsgi:app"]
