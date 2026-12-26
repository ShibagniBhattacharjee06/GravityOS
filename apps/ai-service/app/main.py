from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import os

from app.agents.engineering_advisor import EngineeringAdvisorAgent
from app.agents.knowledge_retriever import KnowledgeRetrievalAgent
from app.agents.report_writer import ReportWriterAgent
from app.agents.mission_planner import MissionPlannerAgent
from app.agents.design_reviewer import DesignReviewerAgent
from app.agents.provenance import ProvenancedResponse

app = FastAPI(
    title="GravityOS Multi-Agent AI Advisory Service",
    description="Specialized, provenanced, non-calculating AI Advisory microservice for space habitat design",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Liveness Probe
@app.get("/live")
def liveness():
    return {"status": "ALIVE"}

# Readiness Probe
@app.get("/ready")
def readiness():
    return {"status": "READY", "service": "AI Advisory Service"}

# Health Endpoint
@app.get("/health")
def health():
    return {
        "status": "HEALTHY",
        "service": "GravityOS Multi-Agent AI Advisory Service",
        "agents": [
            "EngineeringAdvisorAgent",
            "KnowledgeRetrievalAgent",
            "ReportWriterAgent",
            "MissionPlannerAgent",
            "DesignReviewerAgent"
        ]
    }

# Agent 1: Engineering Advisor Endpoint
class AdviceRequest(BaseModel):
    simulationRunId: str
    habitatVersion: str
    radiusMeters: float = Field(..., gt=0)
    rpm: float = Field(..., gt=0)
    gravityG: float
    comfortScore: float
    warnings: List[str] = []

@app.post("/api/v1/ai/advise", response_model=ProvenancedResponse)
def advise_engineering(req: AdviceRequest):
    return EngineeringAdvisorAgent.analyze_simulation(
        simulation_run_id=req.simulationRunId,
        habitat_version=req.habitatVersion,
        radius_m=req.radiusMeters,
        rpm=req.rpm,
        gravity_g=req.gravityG,
        comfort_score=req.comfortScore,
        warnings=req.warnings
    )

# Agent 2: RAG Knowledge Retrieval Endpoint
@app.get("/api/v1/ai/rag/search")
def search_rag(query: str = Query(..., min_length=2), top_k: int = 3):
    return {"query": query, **KnowledgeRetrievalAgent.search_knowledge_base(query, top_k)}

# Agent 3: Executive Report Writer Endpoint
class ReportRequest(BaseModel):
    projectName: str
    missionName: str
    habitatVersion: str
    simulationData: dict

@app.post("/api/v1/ai/report")
def generate_report(req: ReportRequest):
    try:
        return ReportWriterAgent.generate_executive_report(
            project_name=req.projectName,
            mission_name=req.missionName,
            habitat_version=req.habitatVersion,
            simulation_data=req.simulationData
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

# Agent 4: Mission Planner Endpoint
@app.get("/api/v1/ai/plan-mission", response_model=ProvenancedResponse)
def plan_mission(missionType: str = "MARS_TRANSFER", targetG: float = Query(0.38, gt=0, le=2)):
    return MissionPlannerAgent.plan_mission_habitat(missionType, targetG)

# Agent 5: Design Reviewer (Version Comparison) Endpoint
class VersionComparisonRequest(BaseModel):
    versionANumber: int
    versionARadius: float = Field(..., gt=0)
    versionARpm: float = Field(..., gt=0)
    versionBNumber: int
    versionBRadius: float = Field(..., gt=0)
    versionBRpm: float = Field(..., gt=0)

@app.post("/api/v1/ai/compare-versions", response_model=ProvenancedResponse)
def compare_versions(req: VersionComparisonRequest):
    return DesignReviewerAgent.compare_versions(
        version_a_num=req.versionANumber,
        version_a_radius=req.versionARadius,
        version_a_rpm=req.versionARpm,
        version_b_num=req.versionBNumber,
        version_b_radius=req.versionBRadius,
        version_b_rpm=req.versionBRpm
    )

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
