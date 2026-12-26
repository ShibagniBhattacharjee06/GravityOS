from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference
from app.agents import physics


class EngineeringAdvisorAgent:
    """Explains a simulation result. All numbers are derived from the inputs."""

    @staticmethod
    def analyze_simulation(simulation_run_id, habitat_version, radius_m, rpm, gravity_g, comfort_score, warnings) -> ProvenancedResponse:
        a = physics.assess(radius_m, rpm)
        if rpm > physics.RPM_COMFORT_MAX:
            target_rpm = 3.5
            new_r = physics.radius_for(gravity_g, target_rpm)
            rec = (f"Increase radius from {radius_m:.1f} m to {new_r:.1f} m to hold {gravity_g:.2f} g at {target_rpm} RPM "
                   f"(currently {rpm:.2f} RPM).")
        elif a["issues"]:
            new_r = physics.CREW_HEIGHT_M / physics.GRADIENT_MAX
            rec = f"Increase radius to at least {new_r:.1f} m to bring the head-to-foot gradient under {physics.GRADIENT_MAX * 100:.0f}%."
        else:
            rec = f"Keep radius {radius_m:.1f} m at {rpm:.2f} RPM; it meets the planning limits."
        reasoning = (f"Run '{simulation_run_id}': {gravity_g:.2f} g, comfort score {comfort_score:.0f}/100, "
                     f"gradient {a['gradient'] * 100:.1f}%. "
                     + ("Issues: " + "; ".join(a["issues"]) + "." if a["issues"] else "No limit violations.")
                     + (" Engine warnings: " + "; ".join(warnings) + "." if warnings else ""))
        return ProvenancedResponse(
            recommendation=rec, reasoning=reasoning, confidenceScore=1.0,
            provenance=ProvenanceMetadata(
                simulationRunId=simulation_run_id, habitatVersion=habitat_version,
                supportingReferences=[DocumentReference(sourceDoc="NASA-STD-3001 Vol 2 (general reference; limits are literature-based planning values)")],
            ),
        )
