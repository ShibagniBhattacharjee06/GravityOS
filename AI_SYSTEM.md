# GravityOS Multi-Agent AI Advisory Service Specification

The **GravityOS AI Advisory Microservice** is built using Python FastAPI and PostgreSQL `pgvector`. It operates strictly as an advisory copilot and **never performs physics or math calculations directly**.

---

## 5 Specialized AI Agents

1. **Engineering Advisor Agent**:
   - Analyzes physics outputs and explains trade-offs against NASA-STD-3001.
2. **Knowledge Retrieval Agent (RAG)**:
   - Queries 1536-dimensional `pgvector` embeddings over NASA-STD-3001, ESA, ISRO, and aerospace research documents.
3. **Report Writer Agent**:
   - Generates executive summaries and markdown design review documentation.
4. **Mission Planner Agent**:
   - Advises on habitat configurations without mutating database state.
5. **Design Reviewer Agent**:
   - Compares Version A vs Version B design parameters and explains trade-offs.

---

## Provenance Enforcement

Every AI response enforces full source traceability:

```json
{
  "recommendation": "Increase outer radius to 120m to lower RPM to 2.73.",
  "reasoning": "Simulation run reported rotation speed exceeding NASA-STD-3001 optimal comfort limit.",
  "confidenceScore": 0.96,
  "provenance": {
    "simulationRunId": "sim_8f2c1",
    "habitatVersion": "v1.0",
    "agencyStandardApplied": "NASA-STD-3001 Vol 2",
    "supportingReferences": [
      {
        "sourceDoc": "NASA-STD-3001 Vol 2",
        "section": "3.2.1",
        "chunkId": "c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a01"
      }
    ]
  }
}
```
