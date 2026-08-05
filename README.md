# GravityOS

> **Engineering the Future of Artificial Gravity**

GravityOS is an AI-assisted space engineering platform for designing, simulating, and evaluating rotating space habitats for Moon, Mars, and deep-space missions. Designed using publicly available engineering principles and **NASA-STD-3001** bio-astronautics standards where applicable, GravityOS combines a deterministic multi-module physics calculation engine with an **Engineering Copilot** that explains simulation results and evaluates crew comfort.

---

## Pitch & Core Mission Statement

> *"GravityOS is an AI-assisted engineering platform for designing and evaluating rotating space habitats. It combines deterministic physics simulations with an engineering copilot that explains simulation results, helping engineers explore habitat designs more efficiently."*

---

## Key Features & Capabilities

- **High-Precision Multi-Module Physics Engine**: Deterministic centripetal acceleration ($a_c = \omega^2 r$), Coriolis vector distribution, head-to-foot gravity gradients, hoop stress ($\sigma = \rho v^2$), and tether tension.
- **Cinematic 3D Three.js Orbit Viewport**: Photorealistic space viewport featuring orbiting planets (Mars/Earth), PBR metallic materials, directional sunlight, docked Starship spacecraft (`🚀`), camera presets (`Orbit`, `Top`, `Side`, `Front`), and PNG screenshot export.
- **Canva-Style Simplified Designer**: 3 essential controls for beginners (Radius, Target Gravity level, Material) with 20 advanced parameters available under a toggle.
- **Engineering Copilot with Provenance**: Multi-agent AI assistant referencing NASA-STD-3001 standards with strict evidence citations (`"Based on Simulation #482 and NASA-STD-3001..."`).
- **Git-Style CAD Versioning & Autosave**: Immutable design versions ($v1, v2, v3$), branch management (`main`, `experimental-tether`), and team collaboration threads.
- **Industry-Grade Authentication**: Integrated Clerk authentication (`@clerk/nextjs`) supporting Google, GitHub, and email sign-in with session management.
- **Client-Ready PDF Engineering Reports**: Printable PDF report generator complete with executive summary, metrics table, NASA compliance verdict, and AI recommendations.

---

## 🎬 5-Minute Pitch Demo Script

| Time | Action | What to Show / Say |
| :--- | :--- | :--- |
| **Minute 1** | **Landing Page** | Open `http://localhost:3000`. Frame the problem: *"Long-duration space missions cause bone density loss. Crewed Mars habitats require artificial gravity."* |
| **Minute 2** | **Sign In & Dashboard** | Click **"Get Started"**, sign in with Clerk, land on `👋 Welcome back, Shibagni`. Click **"+ New Space Project"**. |
| **Minute 3** | **Project Wizard & 3D Viewport** | 4-step wizard: Select **Mars Transfer**, Crew Size **8**, Target Gravity **0.38g**. Click **"Generate Habitat"**. Show the photorealistic 3D rotating torus in orbit around Mars with the docked Starship spacecraft. Move the **Radius slider** and click **"Run Simulation"**. |
| **Minute 4** | **Engineering Copilot** | Open the bottom-right **"💬 Engineering Copilot"**. Ask: *"Why is my comfort score high?"* Show the cited response referencing NASA-STD-3001 Vol 2. |
| **Minute 5** | **Client PDF Report** | Click **"Reports & Export"** $\rightarrow$ **"Export Client PDF Report"**. Show the formal engineering report ready for client presentation. |

---

## Microservices Architecture

```
                  +-------------------------------------------------------+
                  |              Frontend (Next.js 14 App)                |
                  |   React + TS + TailwindCSS + Three.js + Clerk Auth    |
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

---

## Quick Start (Local Development)

```bash
# 1. Clone Repository & Set Up Environment Template
cd /Users/shibagni/Documents/GravityOS
cp .env.example .env

# 2. Build Shared Package & Monorepo
pnpm --filter @gravityos/shared build

# 3. Launch Platform Microservices
pnpm dev # or npm start inside apps/web
```

Access endpoints:
- **GravityOS 2.0 Web Platform**: `http://localhost:3000`
- **Clerk Sign-In Route**: `http://localhost:3000/sign-in`
- **Backend API OpenAPI Docs**: `http://localhost:4000/api/v1/docs`
- **Physics Engine Health Check**: `http://localhost:4001/health`

---

## Project Documentation Index

- [System Architecture Specification](ARCHITECTURE.md)
- [REST API Reference & OpenAPI Endpoints](API.md)
- [Physics Validation Report](PHYSICS_VALIDATION.md)
- [Multi-Agent AI & Provenance Engine](AI_SYSTEM.md)
- [Deployment, Docker & Infrastructure Setup](DEPLOYMENT.md)
- [Security & Compliance Specification](SECURITY.md)
- [Developer Contribution Guidelines](CONTRIBUTING.md)

---

## License & Compliance Note

Designed using publicly available engineering principles and NASA standards where applicable.  
Copyright © 2026 GravityOS Aerospace Platform. All rights reserved.
