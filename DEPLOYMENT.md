# GravityOS Production Deployment Guide

## Production Architecture & Docker Setup

GravityOS microservices are containerized using multi-stage Docker builds located in `docker/`:

- **Web Frontend (`docker/Dockerfile.web`)**: Node 20 Next.js production build.
- **Backend API (`docker/Dockerfile.backend`)**: Node 20 Express TypeScript production server.
- **Physics Engine (`docker/Dockerfile.physics`)**: Isolated high-precision calculation service.
- **AI Service (`docker/Dockerfile.ai`)**: Python 3.11 FastAPI microservice.

---

## Health, Liveness & Readiness Probes

- **Liveness Probe**: `GET /live` (Returns HTTP 200 `{"status": "ALIVE"}`)
- **Readiness Probe**: `GET /ready` (Verifies database and internal service connectivity)
- **Graceful Shutdown**: Intercepts `SIGTERM` / `SIGINT` to drain HTTP connections and close database pools cleanly.
