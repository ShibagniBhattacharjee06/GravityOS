import { HabitatPhysicsInput } from '@gravityos/shared';
import { PhysicsValidator } from './validator.js';
import { RuleEngine } from './rule-engine.js';
import { MultiModulePhysicsEngine } from './multi-module.js';
import { ExplainabilityEngine, MetricExplanation } from './explainability.js';

export type SimulationStatus = 'SUCCESS' | 'WARNING' | 'FAILED' | 'INVALID_INPUT';

export interface TelemetryMetric {
  metric: string;
  value: number;
  unit: string;
}

export interface ComprehensiveSimulationReport {
  status: SimulationStatus;
  ruleSetApplied: string;
  metrics: TelemetryMetric[];
  warnings: string[];
  recommendations: string[];
  confidence: number;
  explanations: MetricExplanation[];
  engineeringNotes: string;
  rawSimulation: any;
  timestamp: string;
}

export class SimulationOrchestrator {
  static runSimulation(
    input: HabitatPhysicsInput,
    agencyKey: string = 'NASA_STD_3001'
  ): ComprehensiveSimulationReport {
    // 1. Input Validation Layer
    const inputValidation = PhysicsValidator.validateInput(input);
    if (!inputValidation.isValid) {
      return {
        status: 'INVALID_INPUT',
        ruleSetApplied: agencyKey,
        metrics: [],
        warnings: inputValidation.errors,
        recommendations: ['Correct invalid input boundary parameters.'],
        confidence: 0.0,
        explanations: [],
        engineeringNotes: 'Simulation aborted due to input validation failure.',
        rawSimulation: null,
        timestamp: new Date().toISOString(),
      };
    }

    // 2. Fetch Agency Rule Set
    const rules = RuleEngine.getRuleSet(agencyKey);

    // 3. Execute Multi-Module Physics Core
    const sim = MultiModulePhysicsEngine.executeFullSimulation(input);

    // 4. Output Validation Layer
    const outputValidation = PhysicsValidator.validateOutput(
      sim.gravityModule.gravityFractionG,
      sim.structuralModule.hoopStressMPa
    );

    if (!outputValidation.isValid) {
      return {
        status: 'FAILED',
        ruleSetApplied: rules.name,
        metrics: [],
        warnings: outputValidation.errors,
        recommendations: ['Re-evaluate physics parameters to prevent math overflow.'],
        confidence: 0.0,
        explanations: [],
        engineeringNotes: 'Physics output validation failed.',
        rawSimulation: null,
        timestamp: new Date().toISOString(),
      };
    }

    // 5. Generate Deterministic Explainability Reasons
    const explanations = ExplainabilityEngine.generateExplanations(
      input.radiusMeters,
      input.rpm,
      sim.gravityModule.gravityFractionG,
      sim.gradientModule.gravityGradientRatio,
      sim.structuralModule.hoopStressMPa,
      sim.structuralModule.safetyMarginFactor,
      rules
    );

    // 6. Assemble Telemetry Metrics
    const metrics: TelemetryMetric[] = [
      { metric: 'gravity', value: Number(sim.gravityModule.gravityFractionG.toFixed(4)), unit: 'g' },
      { metric: 'rpm', value: Number(input.rpm.toFixed(2)), unit: 'rpm' },
      { metric: 'tangential_velocity', value: Number(sim.gravityModule.tangentialVelocityMs.toFixed(2)), unit: 'm/s' },
      { metric: 'gravity_gradient', value: Number((sim.gradientModule.gravityGradientRatio * 100).toFixed(2)), unit: '%' },
      { metric: 'hoop_stress', value: Number(sim.structuralModule.hoopStressMPa.toFixed(2)), unit: 'MPa' },
      { metric: 'tether_tension', value: Number(sim.structuralModule.tetherTensionKN.toFixed(2)), unit: 'kN' },
      { metric: 'safety_margin', value: Number(sim.structuralModule.safetyMarginFactor.toFixed(2)), unit: 'factor' },
      { metric: 'comfort_score', value: sim.humanFactorsModule.score, unit: 'score' },
      { metric: 'bearing_friction_power', value: Number(sim.powerModule.bearingFrictionLossKW.toFixed(2)), unit: 'kW' },
      { metric: 'spin_up_energy', value: Number(sim.powerModule.spinUpEnergyMJ.toFixed(2)), unit: 'MJ' },
    ];

    // 7. Evaluate Status & Warnings
    const warnings: string[] = [];
    if (sim.humanFactorsModule.zone === 'UNACCEPTABLE') {
      warnings.push(`CRITICAL: RPM (${input.rpm.toFixed(2)}) exceeds motion sickness tolerance boundary.`);
    }
    if (sim.gradientModule.gravityGradientRatio > rules.maxGravityGradientRatio) {
      warnings.push(`WARNING: Head-to-foot gravity gradient exceeds ${rules.maxGravityGradientRatio * 100}% limit.`);
    }
    if (sim.structuralModule.safetyMarginFactor < rules.minStructuralSafetyFactor) {
      warnings.push(`WARNING: Structural safety factor is below required agency threshold (${rules.minStructuralSafetyFactor}).`);
    }

    let status: SimulationStatus = 'SUCCESS';
    if (warnings.length > 0) {
      status = sim.humanFactorsModule.zone === 'UNACCEPTABLE' ? 'FAILED' : 'WARNING';
    }

    const confidence = 0.98; // Analytical deterministic physics calculations have 98%+ precision

    return {
      status,
      ruleSetApplied: rules.name,
      metrics,
      warnings,
      recommendations: sim.humanFactorsModule.recommendations,
      confidence,
      explanations,
      engineeringNotes: `Simulated artificial gravity habitat (R=${input.radiusMeters}m @ ${input.rpm} RPM) evaluated against ${rules.name}. Overall comfort score: ${sim.humanFactorsModule.score}/100.`,
      rawSimulation: sim,
      timestamp: new Date().toISOString(),
    };
  }
}
