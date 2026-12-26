from app.agents.provenance import ProvenanceMetadata, DocumentReference
from app.agents import physics


class ReportWriterAgent:
    """Builds a markdown review from the supplied simulation data only."""

    @staticmethod
    def generate_executive_report(project_name, mission_name, habitat_version, simulation_data: dict) -> dict:
        r, rpm = simulation_data.get("radiusMeters"), simulation_data.get("rpm")
        if not r or not rpm:
            raise ValueError("simulationData needs radiusMeters and rpm")
        a = physics.assess(float(r), float(rpm))
        score = simulation_data.get("comfortScore")
        checks = simulation_data.get("checks") or []
        lines = [f"- [{c.get('severity')}] {c.get('label')}: {c.get('value'):.2f} {c.get('unit')} (limit {c.get('limit')})" for c in checks]
        md = f"""# Design Review: {project_name} - {mission_name}

## Habitat
- Version: {habitat_version}
- Radius: {float(r):.1f} m
- Rotation: {float(rpm):.2f} RPM
- Gravity: {a['gravity_g']:.2f} g
- Comfort score: {score if score is not None else 'n/a'}/100

## Findings
{chr(10).join(lines) if lines else '- No detailed checks supplied.'}
- Head-to-foot gradient: {a['gradient'] * 100:.1f}% (limit {physics.GRADIENT_MAX * 100:.0f}%)
{chr(10).join('- ISSUE: ' + i for i in a['issues'])}

*Generated from supplied simulation data. Limits are literature-based planning values.*
"""
        prov = ProvenanceMetadata(
            simulationRunId=simulation_data.get("simulationRunId"), habitatVersion=habitat_version,
            supportingReferences=[DocumentReference(sourceDoc="NASA-STD-3001 Vol 2 (general reference)")],
        )
        return {"title": f"Design Review - {habitat_version}", "reportMarkdown": md, "provenance": prov.model_dump()}
