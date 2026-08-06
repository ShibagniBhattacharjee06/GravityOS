# GravityOS

> **Engineering the Future of Artificial Gravity**  
> **Created & Developed by Shibagni Bhattacharjee**

GravityOS is a pioneering AI-assisted space engineering platform for designing, simulating, and evaluating rotating space habitats for Moon, Mars, and deep-space missions. Designed using rigorous aerospace engineering principles and **NASA-STD-3001** bio-astronautics standards, GravityOS combines a deterministic multi-module physics calculation engine with an **Engineering Copilot** that explains simulation results, evaluates crew comfort, and generates client-ready technical reports.

---

## 🌟 Why GravityOS is Important & A New Concept in the Market

### 🚀 The Problem & Importance
Long-duration exposure to microgravity ($0g$) causes severe physiological degradation in astronauts—including **1.5% bone mineral density loss per month**, muscle atrophy, cardiovascular deconditioning, visual impairment (SANS), and immune dysfunction. For crewed transit to Mars (6-9 months each way) or long-term orbital habitats, **artificial gravity generated via continuous habitat rotation is an absolute physiological necessity**.

### 💡 Breakthrough Market Concept
Before GravityOS, space habitat designers had to choose between heavy, non-bio-aware CAD tools (SolidWorks, ANSYS) or isolated mathematical scripts that lacked human factors integration. 

GravityOS introduces a **brand-new concept to the aerospace industry**:
1. **Bio-Astronautics First Architecture**: Integrates **NASA-STD-3001** crew comfort limits directly into the structural CAD design loop.
2. **Deterministic Physics Engine**: Real-time centripetal acceleration, Coriolis force vectors, structural hoop stress, and head-to-foot gravity gradient calculations.
3. **AI Engineering Copilot with Provenance**: Multi-agent RAG system referencing verified bio-astronautics standards with strict evidence citations for every design recommendation.
4. **Cinematic 3D Web Environment**: Real-time Three.js orbital visualization with interactive parametric controls (Canva-style simplified interface + 20+ advanced physics toggles).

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

### 6. NASA Bio-Astronautics Human Comfort Limits (NASA-STD-3001)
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
- **GravityOS 2.0 Web Platform**: `http://localhost:3000`
- **Clerk Sign-In Route**: `http://localhost:3000/sign-in`
- **Backend API OpenAPI Docs**: `http://localhost:4000/api/v1/docs`
- **Physics Engine Health Check**: `http://localhost:4001/health`

---

## 📑 Project Documentation Index

- [System Architecture Specification](ARCHITECTURE.md)
- [REST API Reference & OpenAPI Endpoints](API.md)
- [Physics Validation Report](PHYSICS_VALIDATION.md)
- [Multi-Agent AI & Provenance Engine](AI_SYSTEM.md)
- [Deployment, Docker & Infrastructure Setup](DEPLOYMENT.md)
- [Security & Compliance Specification](SECURITY.md)
- [Developer Contribution Guidelines](CONTRIBUTING.md)

---

## 👨‍💻 Created & Authored By

**Shibagni Bhattacharjee**  
*Creator & Chief Architect of GravityOS*  
Designed using aerospace physics principles and NASA bio-astronautics standards.
