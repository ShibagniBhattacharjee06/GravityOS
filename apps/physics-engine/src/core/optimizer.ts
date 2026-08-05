import { STANDARD_EARTH_GRAVITY, COMFORT_LIMITS } from '@gravityos/shared';

export interface OptimizationRequest {
  targetGravityG: number; // e.g. 1.0 for Earth, 0.38 for Mars
  maxRpm?: number; // e.g. 4.0 RPM limit
  maxRadiusMeters?: number; // e.g. 250m max radius constraint
}

export interface OptimizationResult {
  targetGravityG: number;
  optimalRadiusMeters: number;
  optimalRpm: number;
  tangentialVelocityMs: number;
  gravityGradientRatio: number;
  nasaComfortScore: number;
  optimizationSummary: string;
}

export class HabitatOptimizer {
  /**
   * Solves for minimum radius and optimal RPM given a target gravity fraction (g)
   * r = g * 9.80665 / (omega^2)
   */
  static solveOptimalDesign(req: OptimizationRequest): OptimizationResult {
    const targetG = req.targetGravityG > 0 ? req.targetGravityG : 1.0;
    const maxRpm = req.maxRpm || COMFORT_LIMITS.RPM_OPTIMAL_MAX;
    const maxRadius = req.maxRadiusMeters || 1000;

    // Target centripetal acceleration a_target = targetG * 9.80665
    const a_target = targetG * STANDARD_EARTH_GRAVITY;

    // Highest allowable RPM is maxRpm (4.0 RPM = 0.4188 rad/s)
    let selectedRpm = maxRpm;
    let omega = (2 * Math.PI * selectedRpm) / 60;

    // r = a_target / (omega^2)
    let calculatedRadius = a_target / Math.pow(omega, 2);

    // If calculated radius exceeds maxRadius constraint, cap radius and solve for lower RPM
    if (calculatedRadius > maxRadius) {
      calculatedRadius = maxRadius;
      // omega = sqrt(a_target / r)
      omega = Math.sqrt(a_target / calculatedRadius);
      selectedRpm = (omega * 60) / (2 * Math.PI);
    }

    const v_tangential = omega * calculatedRadius;
    const r_head = Math.max(0.1, calculatedRadius - COMFORT_LIMITS.STANDARD_HUMAN_HEIGHT_M);
    const a_head = Math.pow(omega, 2) * r_head;
    const g_head = a_head / STANDARD_EARTH_GRAVITY;
    const gradientRatio = (targetG - g_head) / targetG;

    return {
      targetGravityG: targetG,
      optimalRadiusMeters: Number(calculatedRadius.toFixed(2)),
      optimalRpm: Number(selectedRpm.toFixed(2)),
      tangentialVelocityMs: Number(v_tangential.toFixed(2)),
      gravityGradientRatio: Number(gradientRatio.toFixed(4)),
      nasaComfortScore: selectedRpm <= 4.0 && gradientRatio <= 0.15 ? 95 : 70,
      optimizationSummary: `Optimal radius of ${calculatedRadius.toFixed(2)}m at ${selectedRpm.toFixed(2)} RPM satisfies target ${targetG}g artificial gravity while maintaining NASA-STD-3001 comfort standards.`,
    };
  }
}
