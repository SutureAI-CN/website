FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    WEBSITE_PORT=8010 \
    WEBSITE_CONTENT_DIR=/app/content

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

RUN useradd --create-home --shell /usr/sbin/nologin appuser

COPY app ./app
RUN mkdir -p /app/content && chown -R appuser:appuser /app

USER appuser

EXPOSE 8010

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${WEBSITE_PORT:-8010}"]
