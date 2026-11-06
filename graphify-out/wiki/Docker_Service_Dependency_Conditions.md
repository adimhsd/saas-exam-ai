# Docker Service Dependency Conditions

> 6 nodes · cohesion 0.40

## Key Concepts

- **depends_on** (3 connections) — `docker-compose.yml`
- **postgres** (3 connections) — `docker-compose.yml`
- **redis** (3 connections) — `docker-compose.yml`
- **depends_on** (3 connections) — `docker-compose.yml`
- **condition** (1 connections) — `docker-compose.yml`
- **condition** (1 connections) — `docker-compose.yml`

## Relationships

- [Docker Celery Worker Container Config](Docker_Celery_Worker_Container_Config.md) (1 shared connections)
- [Docker FastAPI Backend Container Config](Docker_FastAPI_Backend_Container_Config.md) (1 shared connections)

## Source Files

- `docker-compose.yml`

## Audit Trail

- EXTRACTED: 8 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*