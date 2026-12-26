import { CentrifugalDynamics, CentrifugalDynamicsOutput } from './centrifugal.js';
import { CoriolisDynamics, CoriolisOutput } from './coriolis.js';
import { GravityGradientDynamics, GravityGradientOutput } from './gradient.js';
import { StructuralDynamics, StructuralAnalysisOutput } from './structural.js';
import { BioHumanFactorsEngine, BioComfortAssessment } from './human-factors.js';
import { HabitatPhysicsInput, HabitatPhysicsOutput } from '@gravityos/shared';

/** Floor-to-floor height of one pressurised deck (m). */
export const DECK_HEIGHT_M = 3.5;

export interface PowerModuleOutput {
  spinUpEnergyMJ: number; // MegaJoules to spin habitat from 0 to target RPM
  bearingFrictionLossKW: number; // Continuous parasitic friction power loss
  annualMaintenancePowerMWh: number;
}

export interface LifeSupportModuleOutput {
  hydroponicsEffectiveAreaSqm: number;
  o2ConsumptionKgDay: number;
  co2ScrubbingPowerKW: number;
}

export interface MultiModulePhysicsResult {
  gravityModule: CentrifugalDynamicsOutput;
  coriolisModule: CoriolisOutput;
  gradientModule: GravityGradientOutput;
  structuralModule: StructuralAnalysisOutput;
  humanFactorsModule: BioComfortAssessment;
  powerModule: PowerModuleOutput;
  lifeSupportModule: LifeSupportModuleOutput;
  aggregatedOutput: HabitatPhysicsOutput;
}

export class MultiModulePhysicsEngine {
  /** Power Module calculations */
  private static solvePowerModule(
    radiusMeters: number,
    omega: number,
    payloadMassTons: number
  ): PowerModuleOutput {
    const payloadMassKg = payloadMassTons * 1000;
    // Moment of inertia for thin rotating cylindrical ring I = m * r^2
    const momentOfInertia = payloadMassKg * Math.pow(radiusMeters, 2);
    // Kinetic rotational energy E_rot = 0.5 * I * omega^2 (Joules -> MJ)
    const kineticEnergyJoules = 0.5 * momentOfInertia * Math.pow(omega, 2);
    const spinUpMJ = kineticEnergyJoules / 1e6;

    // Parasitic magnetic bearing / seal friction loss ~0.05% of rotational kinetic energy per hour
    const frictionKW = (spinUpMJ * 1000 * 0.0005) / 3600;
    const annualMWh = (frictionKW * 8760) / 1000;

    return {
      spinUpEnergyMJ: spinUpMJ,
      bearingFrictionLossKW: frictionKW,
      annualMaintenancePowerMWh: annualMWh,
    };
  }

  /** Life Support Module calculations */
  private static solveLifeSupportModule(
    crewCapacity: number,
    radiusMeters: number
  ): LifeSupportModuleOutput {
    // NASA baseline: ~0.84 kg O2 per crew member per day
    const o2KgDay = crewCapacity * 0.84;
    const co2ScrubbingKW = crewCapacity * 0.15; // 150W per crew member for CDRA scrubbing
    // Hydroponics deck area (approx 50 sqm outer deck per crew member)
    const hydroSqm = crewCapacity * 50;

    return {
      hydroponicsEffectiveAreaSqm: hydroSqm,
      o2ConsumptionKgDay: o2KgDay,
      co2ScrubbingPowerKW: co2ScrubbingKW,
    };
  }

  /** Solves all physics modules in parallel and returns aggregated results */
  static executeFullSimulation(input: HabitatPhysicsInput): MultiModulePhysicsResult {
    const gravityModule = CentrifugalDynamics.solve(input.radiusMeters, input.rpm);
    const coriolisModule = CoriolisDynamics.solve(input.radiusMeters, gravityModule.angularVelocityRadSec);
    const gradientModule = GravityGradientDynamics.solve(
      input.radiusMeters,
      gravityModule.angularVelocityRadSec,
      input.crewHeightMeters
    );
    const structuralModule = StructuralDynamics.solve(
      input.radiusMeters,
      gravityModule.tangentialVelocityMs,
      gravityModule.angularVelocityRadSec,
      input.materialKey,
      input.spokeCount,
      input.payloadMassTons,
      input.hullThicknessCm / 100,
      input.cabinPressureKPa,
      (input.deckCount * DECK_HEIGHT_M) / 2
    );
    const humanFactorsModule = BioHumanFactorsEngine.evaluateComfort(
      input.rpm,
      gravityModule.gravityFractionG,
      gradientModule.gravityGradientRatio,
      coriolisModule.coriolisPerMsWalking
    );
    const powerModule = this.solvePowerModule(
      input.radiusMeters,
      gravityModule.angularVelocityRadSec,
      input.payloadMassTons
    );
    const lifeSupportModule = this.solveLifeSupportModule(input.crewCapacity, input.radiusMeters);

    const aggregatedOutput: HabitatPhysicsOutput = {
      inputs: input,
      angularVelocityRadSec: gravityModule.angularVelocityRadSec,
      tangentialVelocityMs: gravityModule.tangentialVelocityMs,
      centrifugalAccelMs2: gravityModule.centrifugalAccelMs2,
      gravityFractionG: gravityModule.gravityFractionG,
      headLevelGravityFractionG: gradientModule.headGravityFractionG,
      gravityGradientRatio: gradientModule.gravityGradientRatio,
      coriolisRatioPerMs: coriolisModule.coriolisPerMsWalking,
      hoopStressMPa: structuralModule.hoopStressMPa,
      tetherTensionKN: structuralModule.tetherTensionKN,
      safetyMarginFactor: structuralModule.safetyMarginFactor,
      comfort: {
        zone: humanFactorsModule.zone,
        score: humanFactorsModule.score,
        rpmStatus: humanFactorsModule.rpmEvaluation,
        gradientStatus: humanFactorsModule.gradientEvaluation,
      },
      maintenancePowerKW: powerModule.bearingFrictionLossKW,
    };

    return {
      gravityModule,
      coriolisModule,
      gradientModule,
      structuralModule,
      humanFactorsModule,
      powerModule,
      lifeSupportModule,
      aggregatedOutput,
    };
  }
}
