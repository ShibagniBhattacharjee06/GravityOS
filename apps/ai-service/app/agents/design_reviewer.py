from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference
from app.agents import physics


class DesignReviewerAgent:
    """Compares two versions on computed gravity, gradient and limit violations."""

    @staticmethod
    def compare_versions(version_a_num, version_a_radius, version_a_rpm, version_b_num, version_b_radius, version_b_rpm) -> ProvenancedResponse:
        a = physics.assess(version_a_radius, version_a_rpm)
        b = physics.assess(version_b_radius, version_b_rpm)
        la, lb = f"v{version_a_num}", f"v{version_b_num}"
        fmt = lambda l, r, rpm, x: f"{l}: {r:.1f} m @ {rpm:.2f} RPM = {x['gravity_g']:.2f} g, gradient {x['gradient'] * 100:.1f}%, {len(x['issues'])} issue(s)"
        if len(b["issues"]) < len(a["issues"]):
            rec = f"Prefer {lb}: it resolves {len(a['issues']) - len(b['issues'])} limit violation(s) present in {la}."
        elif len(a["issues"]) < len(b["issues"]):
            rec = f"Prefer {la}: {lb} introduces {len(b['issues']) - len(a['issues'])} new limit violation(s)."
        else:
            rec = f"No comfort-limit difference; choose on cost and mass. {lb} radius change: {version_b_radius - version_a_radius:+.1f} m."
        reasoning = fmt(la, version_a_radius, version_a_rpm, a) + ". " + fmt(lb, version_b_radius, version_b_rpm, b) + "."
        if a["issues"] or b["issues"]:
            reasoning += " Issues: " + "; ".join(f"{la} {i}" for i in a["issues"]) + ("; " if a["issues"] and b["issues"] else "") + "; ".join(f"{lb} {i}" for i in b["issues"]) + "."
        return ProvenancedResponse(
            recommendation=rec, reasoning=reasoning, confidenceScore=1.0,
            provenance=ProvenanceMetadata(
                habitatVersion=f"{la} vs {lb}",
                supportingReferences=[DocumentReference(sourceDoc="NASA-STD-3001 Vol 2 (general reference)")],
            ),
        )
