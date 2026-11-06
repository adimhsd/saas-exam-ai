# Docker Healthcheck & Redis Service Config

> 11 nodes · cohesion 0.24

## Key Concepts

- **redis** (6 connections) — `docker-compose.yml`
- **healthcheck** (5 connections) — `docker-compose.yml`
- **healthcheck** (5 connections) — `docker-compose.yml`
- **interval** (2 connections) — `docker-compose.yml`
- **retries** (2 connections) — `docker-compose.yml`
- **test** (2 connections) — `docker-compose.yml`
- **timeout** (2 connections) — `docker-compose.yml`
- **image** (1 connections) — `docker-compose.yml`
- **mem_limit** (1 connections) — `docker-compose.yml`
- **networks** (1 connections) — `docker-compose.yml`
- **restart** (1 connections) — `docker-compose.yml`

## Relationships

- [Docker PostgreSQL Database Container Config](Docker_PostgreSQL_Database_Container_Config.md) (1 shared connections)
- [Docker Compose Network & Volume Orchestration](Docker_Compose_Network_&_Volume_Orchestration.md) (1 shared connections)

## Source Files

- `docker-compose.yml`

## Audit Trail

- EXTRACTED: 15 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*