import { AgencyRuleSet } from './rule-engine.js';

export interface MetricExplanation {
  metric: string;
  value: number;
  unit: string;
  evaluation: 'OPTIMAL' | 'SUB_OPTIMAL' | 'WARNING' | 'CRITICAL';
  reason: string;
  suggestedAction?: string;
}

export class ExplainabilityEngine {
  static generateExplanations(
    radiusMeters: number,
    rpm: number,
    gravityFractionG: number,
    gravityGradientRatio: number,
    hoopStressMPa: number,
    safetyMarginFactor: number,
    rules: AgencyRuleSet
  ): MetricExplanation[] {
    const explanations: MetricExplanation[] = [];

    // 1. Gravity Level Explanation
    if (gravityFractionG < rules.minPreferredGravityG) {
      explanations.push({
        metric: 'gravity',
        value: Number(gravityFractionG.toFixed(3)),
        unit: 'g',
        evaluation: 'SUB_OPTIMAL',
        reason: `Artificial gravity level (${gravityFractionG.toFixed(2)}g) is below preferred agency minimum threshold (${rules.minPreferredGravityG}g). Risk of long-term bone density loss.`,
        suggestedAction: `Increase rotation rate RPM or expand radius to reach ${rules.minPreferredGravityG}g surface gravity.`,
      });
    } else {
      explanations.push({
        metric: 'gravity',
        value: Number(gravityFractionG.toFixed(3)),
        unit: 'g',
        evaluation: 'OPTIMAL',
        reason: `Artificial gravity (${gravityFractionG.toFixed(2)}g) provides adequate physiological load for musculoskeletal preservation.`,
      });
    }

    // 2. Rotation Speed (RPM) Explanation
    if (rpm > rules.maxOptimalRpm) {
      const isCritical = rpm > rules.maxAbsoluteRpm;
      explanations.push({
        metric: 'rpm',
        value: Number(rpm.toFixed(2)),
        unit: 'rpm',
        evaluation: isCritical ? 'CRITICAL' : 'WARNING',
        reason: `Rotation speed of ${rpm.toFixed(2)} RPM exceeds ${rules.name} optimal limit (${rules.maxOptimalRpm} RPM). Induces canal cross-coupling and vestibular disorientation during head movement.`,
        suggestedAction: `Increase outer radius by at least ${Math.round(radiusMeters * 0.25)}m to reduce RPM while keeping gravity constant.`,
      });
    }

    // 3. Gravity Gradient Explanation
    if (gravityGradientRatio > rules.maxGravityGradientRatio) {
      explanations.push({
        metric: 'gravityGradient',
        value: Number((gravityGradientRatio * 100).toFixed(1)),
        unit: '%',
        evaluation: 'WARNING',
        reason: `Head-to-foot hydrostatic gradient of ${(gravityGradientRatio * 100).toFixed(1)}% exceeds the ${rules.maxGravityGradientRatio * 100}% comfort boundary.`,
        suggestedAction: 'Increase outer radius to broaden the centrifugal curvature.',
      });
    }

    // 4. Structural Safety Margin Explanation
    if (safetyMarginFactor < rules.minStructuralSafetyFactor) {
      explanations.push({
        metric: 'safetyMargin',
        value: Number(safetyMarginFactor.toFixed(2)),
        unit: 'factor',
        evaluation: 'CRITICAL',
        reason: `Structural safety margin factor (${safetyMarginFactor.toFixed(2)}) is below mandatory safety limit (${rules.minStructuralSafetyFactor}). Outer rim hoop stress is excessive.`,
        suggestedAction: 'Switch to higher yield strength material (e.g. Carbon Fiber Composite) or decrease tangential velocity.',
      });
    }

    return explanations;
  }
}
