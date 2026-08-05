import { HabitatPhysicsInput } from '@gravityos/shared';
import { MultiModulePhysicsEngine } from './multi-module.js';

export interface EngineeringScenario {
  scenarioId: string;
  name: string;
  input: HabitatPhysicsInput;
}

export interface ScenarioComparisonReport {
  scenarios: Array<{
    scenarioId: string;
    name: string;
    radiusMeters: number;
    rpm: number;
    gravityFractionG: number;
    comfortScore: number;
    hoopStressMPa: number;
    safetyMargin: number;
  }>;
  optimalScenarioId: string;
  comparisonSummary: string;
}

export class ScenarioManager {
  static compareScenarios(scenarios: EngineeringScenario[]): ScenarioComparisonReport {
    let bestScore = -1;
    let optimalId = '';

    const results = scenarios.map((s) => {
      const res = MultiModulePhysicsEngine.executeFullSimulation(s.input);
      const score = res.humanFactorsModule.score;

      if (score > bestScore) {
        bestScore = score;
        optimalId = s.scenarioId;
      }

      return {
        scenarioId: s.scenarioId,
        name: s.name,
        radiusMeters: s.input.radiusMeters,
        rpm: s.input.rpm,
        gravityFractionG: Number(res.gravityModule.gravityFractionG.toFixed(3)),
        comfortScore: res.humanFactorsModule.score,
        hoopStressMPa: Number(res.structuralModule.hoopStressMPa.toFixed(2)),
        safetyMargin: Number(res.structuralModule.safetyMarginFactor.toFixed(2)),
      };
    });

    return {
      scenarios: results,
      optimalScenarioId: optimalId,
      comparisonSummary: `Side-by-side scenario comparison evaluated ${scenarios.length} design configurations. Scenario '${optimalId}' achieved highest NASA comfort score of ${bestScore}/100.`,
    };
  }
}
