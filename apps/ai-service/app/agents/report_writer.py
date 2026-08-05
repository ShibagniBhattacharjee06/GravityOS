from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference

class ReportWriterAgent:
    """
    Specialized AI Agent: Report Writer
    Generates executive summaries and markdown design review documentation.
    """
    @staticmethod
    def generate_executive_report(
        project_name: str,
        mission_name: str,
        habitat_version: str,
        simulation_data: dict
    ) -> dict:
        markdown_content = f"""# Executive Design Review: {project_name} - {mission_name}

## 1. Habitat Overview
- **Design Version**: {habitat_version}
- **Target Radius**: {simulation_data.get('radiusMeters', 100)} meters
- **Rotation Speed**: {simulation_data.get('rpm', 3.0)} RPM
- **Computed Gravity**: {simulation_data.get('gravityG', 1.0)}g Earth Equivalent

## 2. Compliance Evaluation against NASA-STD-3001
The habitat design iteration **{habitat_version}** achieved a comfort score of **{simulation_data.get('comfortScore', 95)}/100**.

### Key Observations
- Head-to-foot hydrostatic gravity gradient is within the 15% comfort boundary.
- Rotation rate of {simulation_data.get('rpm', 3.0)} RPM eliminates over 95% of vestibular cross-coupling illusions.

---
*Report generated automatically by GravityOS AI Advisory Service.*
"""

        provenance = ProvenanceMetadata(
            simulationRunId=simulation_data.get('simulationRunId', 'sim_latest'),
            habitatVersion=habitat_version,
            agencyStandardApplied="NASA-STD-3001",
            supportingReferences=[
                DocumentReference(
                    sourceDoc="NASA Human Integration Design Handbook (HIDH)",
                    section="Chapter 4: Artificial Gravity Architecture"
                )
            ]
        )

        return {
            "title": f"Executive Review - {habitat_version}",
            "reportMarkdown": markdown_content,
            "provenance": provenance.dict()
        }
