from pydantic import BaseModel, Field
from typing import List, Optional


class DocumentReference(BaseModel):
    sourceDoc: str = Field(..., description="Name of reference document")
    section: Optional[str] = Field(None, description="Section or page, only if verified")
    chunkId: Optional[str] = Field(None, description="kb_documents UUID the text was retrieved from")


class ProvenanceMetadata(BaseModel):
    simulationRunId: Optional[str] = None
    habitatVersion: Optional[str] = None
    agencyStandardApplied: str = "NASA-STD-3001 (planning limits)"
    method: str = Field("deterministic-rules", description="How the answer was produced")
    supportingReferences: List[DocumentReference] = Field(default_factory=list)


class ProvenancedResponse(BaseModel):
    recommendation: str
    reasoning: str
    confidenceScore: float = Field(..., ge=0.0, le=1.0, description="1.0 = closed-form calculation; lower = heuristic")
    provenance: ProvenanceMetadata
