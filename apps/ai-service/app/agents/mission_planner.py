from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference
from app.agents import physics

# Planning spin rates (RPM) per mission class; lower = more comfortable but larger structure.
MISSION_RPM = {"MARS_TRANSFER": 2.0, "LUNAR_TRANSFER": 2.0, "ORBITAL_STATION": 3.0}


class MissionPlannerAgent:
    """Sizes a rotating habitat for a target g at a mission-class spin rate."""

    @staticmethod
    def plan_mission_habitat(mission_type: str, target_g: float) -> ProvenancedResponse:
        rpm = MISSION_RPM.get(mission_type, 3.0)
        radius = physics.radius_for(target_g, rpm)
        a = physics.assess(radius, rpm)
        rec = f"For {mission_type} at {target_g} g: radius {radius:.1f} m rotating at {rpm} RPM."
        reason = (f"r = g*9.80665/omega^2 with omega from {rpm} RPM. Head-to-foot gradient {a['gradient'] * 100:.1f}%. "
                  + ("Limit issues: " + "; ".join(a["issues"]) + "." if a["issues"] else "Within planning limits.")
                  + " Structure and mass are not sized here; run a physics analysis.")
        return ProvenancedResponse(
            recommendation=rec, reasoning=reason, confidenceScore=1.0,
            provenance=ProvenanceMetadata(supportingReferences=[DocumentReference(sourceDoc="Planning spin-rate convention (no verified citation)")]),
        )
