export interface CoriolisOutput {
  /** Coriolis acceleration per 1 m/s walking velocity in spin direction (m/s^2) */
  coriolisPerMsWalking: number;
  /** Apparent weight variation percentage when walking prograde (+) vs retrograde (-) */
  progradeWeightShiftPercent: number;
  retrogradeWeightShiftPercent: number;
  /** Cross-coupling acceleration index during rapid 1 rad/s head tilt (rad/s^2) */
  crossCouplingIndex: number;
}

export class CoriolisDynamics {
  /**
   * Calculates Coriolis Acceleration vector magnitude: a_cor = 2 * (omega x v_crew)
   * @param omega Angular velocity (rad/s)
   * @param crewWalkingSpeedMs Walking velocity relative to rotating deck (m/s)
   */
  static calculateCoriolisAccel(omega: number, crewWalkingSpeedMs: number = 1.0): number {
    return 2 * omega * crewWalkingSpeedMs;
  }

  /**
   * Calculates apparent g change percentage when walking prograde (with rotation) vs retrograde (against rotation)
   * v_total = v_tangential +/- v_crew
   * a_eff = (v_total)^2 / r
   */
  static calculateApparentWeightShift(
    radiusMeters: number,
    omega: number,
    crewWalkingSpeedMs: number = 1.4 // Standard human walking pace ~1.4 m/s
  ) {
    const v_tangential = omega * radiusMeters;
    const a_base = Math.pow(v_tangential, 2) / radiusMeters;

    const v_prograde = v_tangential + crewWalkingSpeedMs;
    const a_prograde = Math.pow(v_prograde, 2) / radiusMeters;

    const v_retrograde = v_tangential - crewWalkingSpeedMs;
    const a_retrograde = Math.pow(v_retrograde, 2) / radiusMeters;

    const progradeShiftPercent = ((a_prograde - a_base) / a_base) * 100;
    const retrogradeShiftPercent = ((a_retrograde - a_base) / a_base) * 100;

    return {
      progradeShiftPercent,
      retrogradeShiftPercent,
    };
  }

  /** Full Coriolis Dynamics Solver */
  static solve(radiusMeters: number, omega: number): CoriolisOutput {
    const coriolisPerMs = this.calculateCoriolisAccel(omega, 1.0);
    const weightShift = this.calculateApparentWeightShift(radiusMeters, omega, 1.4);
    // Cross-coupling acceleration experienced by semicircular canals during 1 rad/s pitch/roll head nod
    const crossCoupling = omega * 1.0; 

    return {
      coriolisPerMsWalking: coriolisPerMs,
      progradeWeightShiftPercent: weightShift.progradeShiftPercent,
      retrogradeWeightShiftPercent: weightShift.retrogradeShiftPercent,
      crossCouplingIndex: crossCoupling,
    };
  }
}
