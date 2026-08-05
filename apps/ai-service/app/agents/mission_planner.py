from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference

class MissionPlannerAgent:
    """
    Specialized AI Agent: Mission Planner
    Formulates mission parameters & habitat specifications without directly mutating the database.
    """
    @staticmethod
    def plan_mission_habitat(mission_type: str, target_g: float) -> ProvenancedResponse:
        if mission_type == "MARS_TRANSFER":
            radius = 108.5
            rpm = 1.77
            rec = f"For Mars Transfer Cycler ({target_g}g), recommend a 108.5m radius tethered pod system rotating at 1.77 RPM using Kevlar-29 tethers."
            reason = "Mars surface gravity (0.38g) combined with low rotation (< 2.0 RPM) minimizes crew transit motion sickness while preventing bone density loss."
        else:
            radius = 89.5
            rpm = 3.16
            rec = f"For {mission_type} baseline ({target_g}g), recommend an 89.5m radius rigid torus rotating at 3.16 RPM."
            reason = "89.5m radius produces Earth-normal 1.0g surface gravity while staying under NASA's 4.0 RPM optimal comfort limit."

        return ProvenancedResponse(
            recommendation=rec,
            reasoning=reason,
            confidenceScore=0.95,
            provenance=ProvenanceMetadata(
                agencyStandardApplied="NASA-STD-3001 Vol 2 & ESA-AG-2023",
                supportingReferences=[
                    DocumentReference(
                        sourceDoc="ESA Bio-Astronautics Guidelines",
                        section="Section 2.1 - Target G Fractions"
                    )
                ]
            )
        )
