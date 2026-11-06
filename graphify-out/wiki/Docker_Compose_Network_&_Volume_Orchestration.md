# Docker Compose Network & Volume Orchestration

> 8 nodes · cohesion 0.25

## Key Concepts

- **services** (7 connections) — `docker-compose.yml`
- **docker-compose.yml** (3 connections) — `docker-compose.yml`
- **networks** (2 connections) — `docker-compose.yml`
- **exam-network** (2 connections) — `docker-compose.yml`
- **volumes** (2 connections) — `docker-compose.yml`
- **postgres_data** (2 connections) — `docker-compose.yml`
- **driver** (1 connections) — `docker-compose.yml`
- **driver** (1 connections) — `docker-compose.yml`

## Relationships

- [Docker Celery Worker Container Config](Docker_Celery_Worker_Container_Config.md) (1 shared connections)
- [Docker Next.js Dashboard Container Config](Docker_Next.js_Dashboard_Container_Config.md) (1 shared connections)
- [Docker Nginx Reverse Proxy Config](Docker_Nginx_Reverse_Proxy_Config.md) (1 shared connections)
- [Docker FastAPI Backend Container Config](Docker_FastAPI_Backend_Container_Config.md) (1 shared connections)
- [Docker Healthcheck & Redis Service Config](Docker_Healthcheck_&_Redis_Service_Config.md) (1 shared connections)
- [Docker PostgreSQL Database Container Config](Docker_PostgreSQL_Database_Container_Config.md) (1 shared connections)

## Source Files

- `docker-compose.yml`

## Audit Trail

- EXTRACTED: 13 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*