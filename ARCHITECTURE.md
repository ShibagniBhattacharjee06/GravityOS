# GravityOS Architecture & Clean Architecture Guidelines

## Overview

GravityOS adheres strictly to **Clean Architecture** and microservice isolation principles across presentation, business logic, deterministic physics calculation, AI advisory, and persistent storage layers.

```
                  +-------------------------------------------------------+
                  |              Frontend (Next.js App)                   |
                  |   React + TS + TailwindCSS + Three.js 3D Viewport     |
                  +--------------------------+----------------------------+
                                             | REST / JWT / Request-ID
                                             v
                  +-------------------------------------------------------+
                  |               Backend (Node.js / Express API)         |
                  |  Auth (JWT/OAuth) | Missions | Habitats | Versions    |
                  +-------------+--------------------+--------------------+
                                |                    |
          Internal REST / gRPC  |                    | Internal REST
                                v                    v
   +------------------------------------+  +------------------------------------+
   |   Physics & Human Factors Engine   |  |     AI Advisory Service (FastAPI)  |
   |   (InputValidator -> RuleEngine -> |  |     (5 Specialized Agents +        |
   |   MultiModuleCore -> Explainers)   |  |      RAG + Vector Search)          |
   +------------------------------------+  +-----------------+------------------+
                                                             |
                                                             v
                  +-------------------------------------------------------+
                  |         PostgreSQL + pgvector Database               |
                  |  Users, Habitats, Versions, Metrics, RAG Vectors      |
                  +-------------------------------------------------------+
```

## Architectural Principles

1. **AI Non-Calculating Guarantee**: The AI service **never** computes physics formulas. It is restricted to explaining, summarizing, and referencing deterministic physics calculation outputs.
2. **Git-Like CAD Versioning**: Habitat designs are never overwritten. Every save creates an immutable `habitat_versions` record under a designated `branch_name` (`main`, `experimental-tether`).
3. **Pluggable Physics Modules**: The Physics Engine is split into independent modules: `GravityModule`, `CoriolisModule`, `GradientModule`, `StructuralModule`, `HumanFactorsModule`, `PowerModule`, and `LifeSupportModule`.
4. **Optimistic Locking**: Prevents concurrent write collisions via `version_lock` checks.
5. **Soft Delete**: Data retention policies enforce `deleted_at` soft deletions across all core entities.
