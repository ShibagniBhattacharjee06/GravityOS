from pydantic import BaseModel, Field
from typing import List, Optional

class DocumentReference(BaseModel):
    sourceDoc: str = Field(..., description="Name of reference document (e.g. NASA-STD-3001 Vol 2)")
    section: Optional[str] = Field(None, description="Section code or page number")
    chunkId: Optional[str] = Field(None, description="Database UUID chunk reference")

class ProvenanceMetadata(BaseModel):
    simulationRunId: Optional[str] = Field(None, description="ID of calculated simulation run")
    habitatVersion: Optional[str] = Field(None, description="Habitat design version (e.g. v3.4)")
    agencyStandardApplied: str = Field("NASA-STD-3001", description="Agency standard referenced")
    supportingReferences: List[DocumentReference] = Field(default_factory=list)

class ProvenancedResponse(BaseModel):
    recommendation: str = Field(..., description="Actionable AI engineering recommendation")
    reasoning: str = Field(..., description="Deterministic physics-grounded explanation")
    confidenceScore: float = Field(..., ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0")
    provenance: ProvenanceMetadata
