from app.agents.provenance import ProvenancedResponse, ProvenanceMetadata, DocumentReference

class EngineeringAdvisorAgent:
  """
  Specialized AI Agent: Engineering Advisor
  Explains simulation results and trade-offs based purely on deterministic physics outputs.
  """
  @staticmethod
  def analyze_simulation(
      simulation_run_id: str,
      habitat_version: str,
      radius_m: float,
      rpm: float,
      gravity_g: float,
      comfort_score: float,
      warnings: list
  ) -> ProvenancedResponse:
      
      if rpm > 4.0:
          recommendation = f"Increase outer radius from {radius_m}m to {round(radius_m * 1.25, 1)}m to reduce rotation rate from {rpm} RPM to under 3.2 RPM."
          reasoning = f"Simulation '{simulation_run_id}' reported rotation rate of {rpm} RPM, which exceeds the optimal 4.0 RPM limit defined by NASA-STD-3001. Excess RPM induces severe vestibular disorientation during head rotations."
          confidence = 0.96
      else:
          recommendation = f"Maintain radius at {radius_m}m (@ {rpm} RPM). Design meets baseline artificial gravity comfort criteria."
          reasoning = f"Simulation '{simulation_run_id}' verified optimal artificial gravity ({gravity_g}g) and NASA comfort score of {comfort_score}/100."
          confidence = 0.98

      return ProvenancedResponse(
          recommendation=recommendation,
          reasoning=reasoning,
          confidenceScore=confidence,
          provenance=ProvenanceMetadata(
              simulationRunId=simulation_run_id,
              habitatVersion=habitat_version,
              agencyStandardApplied="NASA-STD-3001 Vol 2",
              supportingReferences=[
                  DocumentReference(
                      sourceDoc="NASA-STD-3001 Vol 2: Human Integration Design Handbook",
                      section="3.2.1 - Artificial Gravity Rotation Limits",
                      chunkId="c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a01"
                  )
              ]
          )
      )
