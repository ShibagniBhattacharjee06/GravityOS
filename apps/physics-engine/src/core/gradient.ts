import { STANDARD_EARTH_GRAVITY, COMFORT_LIMITS } from '@gravityos/shared';

export interface GravityGradientOutput {
  feetGravityFractionG: number;
  headGravityFractionG: number;
  headToFootDeltaG: number;
  gravityGradientRatio: number; // (g_feet - g_head) / g_feet
  isCompliantWithNasaStd3001: boolean;
}

export class GravityGradientDynamics {
  /**
   * Calculates head-to-foot hydrostatic gravity gradient for a standing human.
   * r_feet = outer rim radius
   * r_head = r_feet - crew_height (1.83m)
   */
  static solve(
    radiusMeters: number,
    omega: number,
    crewHeightMeters: number = COMFORT_LIMITS.STANDARD_HUMAN_HEIGHT_M
  ): GravityGradientOutput {
    const a_feet = Math.pow(omega, 2) * radiusMeters;
    const g_feet = a_feet / STANDARD_EARTH_GRAVITY;

    const r_head = Math.max(0.1, radiusMeters - crewHeightMeters);
    const a_head = Math.pow(omega, 2) * r_head;
    const g_head = a_head / STANDARD_EARTH_GRAVITY;

    const deltaG = g_feet - g_head;
    const gradientRatio = g_feet > 0 ? deltaG / g_feet : 0;

    return {
      feetGravityFractionG: g_feet,
      headGravityFractionG: g_head,
      headToFootDeltaG: deltaG,
      gravityGradientRatio: gradientRatio,
      isCompliantWithNasaStd3001: gradientRatio <= COMFORT_LIMITS.MAX_GRAVITY_GRADIENT_RATIO,
    };
  }
}
