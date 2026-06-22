FROM python:3.11-slim

# Metadata image
LABEL maintainer="AI Exam Assessment System"
LABEL description="FastAPI backend + Celery worker"

# Set working directory
WORKDIR /app

# Install system dependencies
# libpq-dev untuk psycopg2, libmagic untuk python-magic
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    libmagic1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements terlebih dahulu untuk cache layer Docker
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy seluruh kode backend
COPY . .

# Buat direktori untuk file temporary jika diperlukan
RUN mkdir -p /tmp/uploads

# Expose port FastAPI
EXPOSE 8000

# Healthcheck endpoint
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Jalankan FastAPI dengan uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2", "--proxy-headers", "--forwarded-allow-ips", "*"]
