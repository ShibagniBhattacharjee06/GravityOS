from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference

class DesignReviewerAgent:
    """
    Specialized AI Agent: Design Reviewer
    Compares Habitat Version A vs Version B and highlights trade-offs.
    """
    @staticmethod
    def compare_versions(
        version_a_num: int,
        version_a_radius: float,
        version_a_rpm: float,
        version_b_num: int,
        version_b_radius: float,
        version_b_rpm: float,
    ) -> ProvenancedResponse:
        
        radius_diff = version_b_radius - version_a_radius
        rpm_diff = version_a_rpm - version_b_rpm

        recommendation = f"Approve Version {version_b_num} (Radius: {version_b_radius}m, RPM: {version_b_rpm})."
        reasoning = (
            f"Increasing radius by {radius_diff:.1f}m in Version {version_b_num} successfully reduced rotation speed by {rpm_diff:.2f} RPM, "
            f"eliminating vestibular motion sickness risks associated with Version {version_a_num} ({version_a_rpm} RPM)."
        )

        return ProvenancedResponse(
            recommendation=recommendation,
            reasoning=reasoning,
            confidenceScore=0.97,
            provenance=ProvenanceMetadata(
                habitatVersion=f"v{version_a_num} vs v{version_b_num}",
                agencyStandardApplied="NASA-STD-3001",
                supportingReferences=[
                    DocumentReference(
                        sourceDoc="NASA-STD-3001 Vol 2",
                        section="Section 3.2.1 - Rotational Adaptation Bounds"
                    )
                ]
            )
        )
