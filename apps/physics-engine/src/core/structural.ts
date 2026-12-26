import { STRUCTURAL_MATERIALS, StructuralMaterial } from '@gravityos/shared';

export interface StructuralAnalysisOutput {
  materialName: string;
  /** Rotational (shell self-mass) hoop stress, MPa */
  rotationalStressMPa: number;
  /** Cabin pressure hoop stress sigma = P r_tube / t, MPa */
  pressureStressMPa: number;
  /** Total hoop stress = rotational + pressure, MPa */
  hoopStressMPa: number;
  tetherTensionKN: number;
  totalCentripetalForceKN: number;
  safetyMarginFactor: number;
  isStructurallySound: boolean;
}

export class StructuralDynamics {
  /**
   * Calculates hoop stress in rotating rim: sigma = density * v^2 (in Pascals -> converted to MPa)
   */
  static calculateHoopStressMPa(densityKgM3: number, tangentialVelocityMs: number): number {
    const stressPascals = densityKgM3 * Math.pow(tangentialVelocityMs, 2);
    return stressPascals / 1e6; // Convert Pa to MPa
  }

  /** Thin-wall pressure vessel hoop stress sigma = P * r / t (MPa); r is the radius of the pressurised tube, not the ring */
  static calculatePressureStressMPa(pressureKPa: number, tubeRadiusMeters: number, thicknessMeters: number): number {
    return thicknessMeters > 0 ? (pressureKPa * 1000 * tubeRadiusMeters) / thicknessMeters / 1e6 : Infinity;
  }

  /**
   * Calculates centripetal force and tether tension under spinning payload mass.
   * F_c = m * omega^2 * r
   * Tension per spoke = F_c / N_spokes
   */
  static calculateTetherTension(
    payloadMassTons: number,
    omega: number,
    radiusMeters: number,
    spokeCount: number
  ) {
    const payloadMassKg = payloadMassTons * 1000;
    const totalCentripetalForceN = payloadMassKg * Math.pow(omega, 2) * radiusMeters;
    const forceKN = totalCentripetalForceN / 1000;
    const tensionPerSpokeKN = spokeCount > 0 ? forceKN / spokeCount : forceKN;

    return {
      totalCentripetalForceKN: forceKN,
      tetherTensionKN: tensionPerSpokeKN,
    };
  }

  /** Full Structural Mechanics Solver */
  static solve(
    radiusMeters: number,
    tangentialVelocityMs: number,
    omega: number,
    materialKey: string,
    spokeCount: number,
    payloadMassTons: number,
    hullThicknessMeters: number = 0.15,
    cabinPressureKPa: number = 101.325,
    tubeRadiusMeters: number = 5.25
  ): StructuralAnalysisOutput {
    const material: StructuralMaterial =
      STRUCTURAL_MATERIALS[materialKey] || STRUCTURAL_MATERIALS.CARBON_FIBER_COMPOSITE;

    const rotationalStress = this.calculateHoopStressMPa(material.densityKgM3, tangentialVelocityMs);
    const pressureStress = this.calculatePressureStressMPa(cabinPressureKPa, tubeRadiusMeters, hullThicknessMeters);
    const hoopStress = rotationalStress + pressureStress;
    const tether = this.calculateTetherTension(payloadMassTons, omega, radiusMeters, spokeCount);

    const allowableStressMPa = material.yieldStrengthMPa / material.safetyFactor;
    const safetyMarginFactor = hoopStress > 0 ? allowableStressMPa / hoopStress : 999;

    return {
      materialName: material.name,
      rotationalStressMPa: rotationalStress,
      pressureStressMPa: pressureStress,
      hoopStressMPa: hoopStress,
      tetherTensionKN: tether.tetherTensionKN,
      totalCentripetalForceKN: tether.totalCentripetalForceKN,
      safetyMarginFactor,
      isStructurallySound: safetyMarginFactor >= 1.0,
    };
  }
}
