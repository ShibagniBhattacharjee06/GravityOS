import { HabitatPhysicsInput, STRUCTURAL_MATERIALS, COMFORT_LIMITS } from '@gravityos/shared';
import { MultiModulePhysicsEngine } from './multi-module.js';
import { PhysicsValidator } from './validator.js';

/** Solar constant at 1 AU (W/m^2). */
const SOLAR_CONSTANT_W_M2 = 1361;
/** Assumed array efficiency (triple-junction cells) x packing/pointing/degradation losses. */
const ARRAY_EFFICIENCY = 0.3 * 0.9;
/** Assumed ECLSS electrical load per crew member (kW). Planning estimate, not a validated figure. */
const ECLSS_KW_PER_CREW = 2.0;
/** Crew body mass (kg) used for apparent-weight output. */
const CREW_MASS_KG = 80;
/** Blood density (kg/m^3) and heart-to-foot distance (m) for hydrostatic pressure. */
const BLOOD_DENSITY = 1060;
const HEART_TO_FOOT_M = 1.3;

export type CheckSeverity = 'PASS' | 'WARN' | 'FAIL';
export interface DesignCheck {
  id: string;
  label: string;
  severity: CheckSeverity;
  value: number;
  unit: string;
  limit: string;
  detail: string;
}

export interface HabitatAnalysis {
  gravityG: number;
  rpm: number;
  tangentialVelocityMs: number;
  gravityGradientRatio: number;
  coriolisPerMs: number;
  rotationalStressMPa: number;
  pressureStressMPa: number;
  hoopStressMPa: number;
  tetherTensionKN: number;
  safetyMarginFactor: number;
  comfortScore: number;
  comfortZone: string;
  bearingFrictionPowerKW: number;
  spinUpEnergyMJ: number;
  solarPowerGeneratedKW: number;
  eclssPowerNeededKW: number;
  powerBalanceKW: number;
  radiationShieldingGcm2: number;
  crewApparentWeightKg: number;
  bloodPressureGradientKPa: number;
  o2ConsumptionKgDay: number;
  hydroponicsAreaSqM: number;
  checks: DesignCheck[];
  overall: CheckSeverity;
  assumptions: string[];
}

const worst = (c: DesignCheck[]): CheckSeverity =>
  c.some((x) => x.severity === 'FAIL') ? 'FAIL' : c.some((x) => x.severity === 'WARN') ? 'WARN' : 'PASS';

export class HabitatAnalyzer {
  static analyze(input: HabitatPhysicsInput): HabitatAnalysis {
    const v = PhysicsValidator.validateInput(input);
    if (!v.isValid) throw new Error(v.errors.join(' '));

    const sim = MultiModulePhysicsEngine.executeFullSimulation(input);
    const g = sim.gravityModule.gravityFractionG;
    const material = STRUCTURAL_MATERIALS[input.materialKey] || STRUCTURAL_MATERIALS.CARBON_FIBER_COMPOSITE;

    const solarKW = (input.solarPanelAreaSqM * SOLAR_CONSTANT_W_M2 * ARRAY_EFFICIENCY) / 1000;
    const eclssKW = input.crewCapacity * ECLSS_KW_PER_CREW + sim.lifeSupportModule.co2ScrubbingPowerKW;
    const loadKW = eclssKW + sim.powerModule.bearingFrictionLossKW;
    // Hull areal density: thickness (cm) x density (g/cm^3) = g/cm^2
    const shieldGcm2 = input.hullThicknessCm * (material.densityKgM3 / 1000);
    // Hydrostatic blood-pressure difference heart->foot at mean local acceleration
    const aMean = sim.gravityModule.centrifugalAccelMs2 * (1 - HEART_TO_FOOT_M / (2 * input.radiusMeters));
    const bloodKPa = (BLOOD_DENSITY * aMean * HEART_TO_FOOT_M) / 1000;

    const gradPct = sim.gradientModule.gravityGradientRatio * 100;
    const checks: DesignCheck[] = [
      {
        id: 'rpm', label: 'Rotation rate', value: input.rpm, unit: 'RPM', limit: `<= ${COMFORT_LIMITS.RPM_OPTIMAL_MAX} (hard ${COMFORT_LIMITS.RPM_ABSOLUTE_MAX})`,
        severity: input.rpm <= COMFORT_LIMITS.RPM_OPTIMAL_MAX ? 'PASS' : input.rpm <= COMFORT_LIMITS.RPM_ABSOLUTE_MAX ? 'WARN' : 'FAIL',
        detail: sim.humanFactorsModule.rpmEvaluation,
      },
      {
        id: 'gravity', label: 'Artificial gravity', value: g, unit: 'g', limit: `${COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G} - ${COMFORT_LIMITS.GRAVITY_MAX_PREFERRED_G}`,
        severity: g >= COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G && g <= COMFORT_LIMITS.GRAVITY_MAX_PREFERRED_G ? 'PASS' : 'WARN',
        detail: 'Below ~0.3 g there is no human data on bone/muscle preservation.',
      },
      {
        id: 'gradient', label: 'Head-to-foot gradient', value: gradPct, unit: '%', limit: `<= ${COMFORT_LIMITS.MAX_GRAVITY_GRADIENT_RATIO * 100}`,
        severity: gradPct <= COMFORT_LIMITS.MAX_GRAVITY_GRADIENT_RATIO * 100 ? 'PASS' : 'WARN',
        detail: sim.humanFactorsModule.gradientEvaluation,
      },
      {
        id: 'structure', label: 'Structural safety margin', value: sim.structuralModule.safetyMarginFactor, unit: 'x', limit: '>= 1.0',
        severity: sim.structuralModule.safetyMarginFactor >= 1.5 ? 'PASS' : sim.structuralModule.safetyMarginFactor >= 1 ? 'WARN' : 'FAIL',
        detail: `Hoop stress ${sim.structuralModule.hoopStressMPa.toFixed(1)} MPa (rotation ${sim.structuralModule.rotationalStressMPa.toFixed(1)} + pressure ${sim.structuralModule.pressureStressMPa.toFixed(1)}) vs ${material.name} allowable ${(material.yieldStrengthMPa / material.safetyFactor).toFixed(0)} MPa.`,
      },
      {
        id: 'power', label: 'Power balance', value: solarKW - loadKW, unit: 'kW', limit: '>= 0',
        severity: solarKW >= loadKW ? 'PASS' : 'FAIL',
        detail: `Generation ${solarKW.toFixed(0)} kW vs load ${loadKW.toFixed(0)} kW (ECLSS + bearings).`,
      },
      {
        id: 'radiation', label: 'Hull shielding', value: shieldGcm2, unit: 'g/cm2', limit: '>= 20 (planning)',
        severity: shieldGcm2 >= 20 ? 'PASS' : 'WARN',
        detail: 'Hull areal density only; no regolith or storm shelter modelled.',
      },
    ];

    return {
      gravityG: g,
      rpm: input.rpm,
      tangentialVelocityMs: sim.gravityModule.tangentialVelocityMs,
      gravityGradientRatio: sim.gradientModule.gravityGradientRatio,
      coriolisPerMs: sim.coriolisModule.coriolisPerMsWalking,
      rotationalStressMPa: sim.structuralModule.rotationalStressMPa,
      pressureStressMPa: sim.structuralModule.pressureStressMPa,
      hoopStressMPa: sim.structuralModule.hoopStressMPa,
      tetherTensionKN: sim.structuralModule.tetherTensionKN,
      safetyMarginFactor: sim.structuralModule.safetyMarginFactor,
      comfortScore: sim.humanFactorsModule.score,
      comfortZone: sim.humanFactorsModule.zone,
      bearingFrictionPowerKW: sim.powerModule.bearingFrictionLossKW,
      spinUpEnergyMJ: sim.powerModule.spinUpEnergyMJ,
      solarPowerGeneratedKW: solarKW,
      eclssPowerNeededKW: eclssKW,
      powerBalanceKW: solarKW - loadKW,
      radiationShieldingGcm2: shieldGcm2,
      crewApparentWeightKg: CREW_MASS_KG * g,
      bloodPressureGradientKPa: bloodKPa,
      o2ConsumptionKgDay: sim.lifeSupportModule.o2ConsumptionKgDay,
      hydroponicsAreaSqM: sim.lifeSupportModule.hydroponicsEffectiveAreaSqm,
      checks,
      overall: worst(checks),
      assumptions: [
        `Solar: ${SOLAR_CONSTANT_W_M2} W/m2 x ${ARRAY_EFFICIENCY.toFixed(2)} efficiency (1 AU, always sunlit).`,
        `ECLSS load: ${ECLSS_KW_PER_CREW} kW per crew + CO2 scrubbing (planning estimate).`,
        'Hull assumed to be one material (density used for shielding and rotational stress).',
        'Thin-wall hoop stress; no stress concentrations, fatigue, or buckling.',
        'Comfort limits are literature-based planning values, not verbatim NASA-STD-3001 requirements.',
      ],
    };
  }
}
