<div align="center">

  <img src="https://upload.wikimedia.org/wikipedia/commons/e/e0/Rotating_space_station.gif" alt="Rotating Space Habitat Torus" width="100%" max-height="400px" style="border-radius: 12px; object-fit: cover;" />

  # 🪐 GravityOS

  ### *Engineering the Future of Artificial Gravity & Space Habitats*

  **Created & Developed by [Shibagni Bhattacharjee](https://github.com/ShibagniBhattacharjee06)**

  [![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
  [![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 🛠️ Key Skills & Domain Expertise Applied

This project demonstrates deep expertise across aerospace engineering, computer graphics, and production full-stack AI development:

- 🛰️ **Bio-Astronautics & Space Physics Systems**: Centripetal gravity modeling ($a_c = \omega^2 r$), 3D Coriolis force vector distribution, head-to-foot gravity gradients, hoop stress structural mechanics, and **NASA-STD-3001** human comfort compliance.
- 🎨 **3D Computer Graphics & WebGL**: Three.js orbital viewports, PBR metallic materials, directional orbital lighting, docked spacecraft models (`Starship 🚀`), preset camera switching, and real-time canvas screenshot generation.
- 🧠 **Multi-Agent AI Systems & RAG**: Vector embedding search with `pgvector`, FastAPI microservice architecture, multi-agent AI copilot orchestration (Mission Planner, Design Reviewer, Provenance Engine) delivering evidence-cited responses.
- ⚛️ **Modern Full-Stack & Monorepo Architecture**: Next.js 14 (App Router), React 18, TypeScript, TailwindCSS, Zustand state management, Clerk OAuth authentication, PNPM monorepo workspace (`packages/shared`).
- 🗄️ **Systems Engineering & Data Persistence**: Express.js REST API microservice, PostgreSQL database design, JWT authentication, request tracing middleware, and printable client PDF report generators (`pdfkit`).
- 🐳 **DevOps & Infrastructure Containerization**: Multi-container Docker Compose setup, GitHub Actions CI/CD workflows, environment isolation, and automated testing suites (Jest, Vitest, PyTest).

---

## 🌟 Why GravityOS is Important & A New Concept in the Market

<div align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/f/f3/Stanford_Torus.gif" alt="Stanford Torus Space Habitat" width="80%" style="border-radius: 10px;" />
</div>

### 🚀 The Problem & Necessity
Long-duration microgravity ($0g$) causes severe physiological degradation in astronauts:
- **1.0% to 1.5% bone mineral density loss per month**
- Severe muscle atrophy and cardiovascular deconditioning
- Spaceflight-Associated Neuro-ocular Syndrome (SANS)

For crewed transit to Mars (6-9 months each way) or long-term deep-space stations, **artificial gravity generated via continuous rotation is an essential survival mechanism**.

### 💡 Breakthrough Market Concept
Before **GravityOS**, aerospace engineers had to choose between static, non-bio-aware CAD tools (SolidWorks, ANSYS) or disconnected mathematical scripts.

**GravityOS introduces a brand-new concept to the aerospace industry:**
- 🧬 **Bio-Astronautics First CAD**: Integrates **NASA-STD-3001** crew comfort limits directly into the structural CAD design loop.
- 📐 **Deterministic Multi-Module Physics**: Real-time centripetal acceleration, Coriolis force vectors, structural hoop stress, and gravity gradient calculations.
- 🤖 **AI Engineering Copilot with Provenance**: Multi-agent RAG system referencing verified bio-astronautics standards with strict evidence citations.
- 🎨 **Canva-Style Simplified Interface**: 3 essential controls for beginners with 20+ advanced physics toggles for senior aerospace engineers.

---

## 📐 Core Physics & Mathematical Formulas Used

GravityOS evaluates rotating space structures using exact aerospace equations:

### 1. Centripetal Artificial Gravity
The artificial gravity $a_c$ experienced at radius $r$ rotating at angular velocity $\omega$ (rad/s) or tangential velocity $v$ (m/s):
$$a_c = \omega^2 \cdot r = \frac{v^2}{r}$$

Rotation speed in RPM (Revolutions Per Minute):
$$\text{RPM} = \frac{30}{\pi} \cdot \sqrt{\frac{g_{\text{target}} \cdot 9.80665}{r}}$$

### 2. Coriolis Acceleration Vector
Apparent acceleration experienced by crew members moving inside a rotating frame with relative velocity vector $\vec{v}'$:
$$\vec{a}_{\text{Coriolis}} = -2 \left( \vec{\omega} \times \vec{v}' \right)$$

### 3. Head-to-Foot Gravity Gradient
The percentage difference in artificial gravity between an astronaut's feet ($r$) and head ($r - h$, where $h \approx 1.8\text{ m}$):
$$\Delta g = \frac{g_{\text{feet}} - g_{\text{head}}}{g_{\text{feet}}} \times 100\% = \frac{h}{r} \times 100\%$$

### 4. Structural Hoop Stress
Tensile stress $\sigma$ induced in the outer rim shell due to rotation at rim velocity $v$ and material density $\rho$:
$$\sigma = \rho \cdot v^2 = \rho \cdot \omega^2 \cdot r^2$$

### 5. Tapered Tether Structural Ratio
Cross-sectional area ratio between tether hub $A_{\text{hub}}$ and rim attachment $A_{\text{rim}}$ for mass optimization under allowable material stress $\sigma_{\text{allowable}}$:
$$\frac{A_{\text{hub}}}{A_{\text{rim}}} = \exp\left( \frac{\rho \cdot v^2}{2 \cdot \sigma_{\text{allowable}}} \right)$$

### 6. NASA Bio-Astronautics Human Comfort Envelope (NASA-STD-3001)
- **Maximum Rotation Rate**: $\text{RPM} \le 4.0$ (prevents motion sickness & vestibulo-ocular disorientation)
- **Maximum Head-to-Foot Gradient**: $\Delta g \le 15\%$
- **Target Artificial Gravity**: $0.38g$ (Mars equivalent) to $1.0g$ (Earth equivalent)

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

## 🏗️ Microservices Architecture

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
   +------------------------------------+  +-----------------+------------------+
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

## ⚡ Quick Start (Local Development)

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
- 🌐 **GravityOS 2.0 Web Platform**: `http://localhost:3000`
- 🔐 **Clerk Sign-In Route**: `http://localhost:3000/sign-in`
- 📑 **Backend API OpenAPI Docs**: `http://localhost:4000/api/v1/docs`
- 🩺 **Physics Engine Health Check**: `http://localhost:4001/health`

---

## 🚀 Future Scope & Roadmap

- 🥽 **Immersive WebXR / VR Inspection Mode**: Walk inside the rotating habitat module in virtual reality to test ergonomics and crew movement under simulated Coriolis effects.
- 🔬 **Finite Element Analysis (FEA) Integration**: Real-time stress heatmaps on structural tethers and inflatable module walls.
- 🛡️ **Radiation & ISRU Shielding Calculations**: Soil/regolith mass requirement estimators for cosmic ray protection ($g$-loading vs. radiation mass trade-offs).
- 🛰️ **Commercial Orbital Station APIs**: Export CAD models directly to OpenUSD, STEP, and Unreal Engine 5 formats for aerospace contractors.

---

## 📚 Technical Documentation Quick-Links

| Document | Link | Focus Area |
| :--- | :--- | :--- |
| **System Architecture** | [ARCHITECTURE.md](ARCHITECTURE.md) | Microservices layout, IPC protocols, database schemas |
| **REST API Reference** | [API.md](API.md) | OpenAPI specification, JWT authentication, endpoints |
| **Physics Validation** | [PHYSICS_VALIDATION.md](PHYSICS_VALIDATION.md) | Derivations, benchmark validation cases & numerical proofs |
| **AI Advisory Engine** | [AI_SYSTEM.md](AI_SYSTEM.md) | Multi-agent orchestration, RAG setup & prompt engineering |
| **Deployment Setup** | [DEPLOYMENT.md](DEPLOYMENT.md) | Docker Compose, environment variables, production deployment |

---

<div align="center">
  <p><b>GravityOS Aerospace Platform</b> • Designed & Authored by <b>Shibagni Bhattacharjee</b></p>
</div>
