import { COMFORT_LIMITS, ComfortZone } from '@gravityos/shared';

export interface BioComfortAssessment {
  zone: ComfortZone;
  score: number; // 0 to 100
  rpmEvaluation: string;
  gradientEvaluation: string;
  vestibularNauseaRisk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  recommendations: string[];
}

export class BioHumanFactorsEngine {
  /**
   * Evaluates bio-astronautic comfort based on NASA-STD-3001 Vol 2 guidelines.
   */
  static evaluateComfort(
    rpm: number,
    gravityFractionG: number,
    gravityGradientRatio: number,
    coriolisPerMs: number
  ): BioComfortAssessment {
    const recommendations: string[] = [];
    let score = 100;
    let zone: ComfortZone = 'OPTIMAL';
    let vestibularRisk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';

    // 1. Evaluate Rotation Rate (RPM) Limits
    let rpmEval = `RPM ${rpm.toFixed(2)} is within optimal comfort limit (< 4.0 RPM).`;
    if (rpm <= COMFORT_LIMITS.RPM_OPTIMAL_MAX) {
      // Optimal zone (<= 4 RPM)
      vestibularRisk = 'LOW';
    } else if (rpm <= COMFORT_LIMITS.RPM_ABSOLUTE_MAX) {
      // Elevated risk zone (4 - 6 RPM)
      score -= (rpm - 4.0) * 20; // Deduct 20 pts per RPM above 4
      zone = 'ELEVATED_RISK';
      vestibularRisk = 'MODERATE';
      rpmEval = `RPM ${rpm.toFixed(2)} exceeds 4.0 RPM threshold. Requires crew adaptation training.`;
      recommendations.push('Consider increasing habitat radius to lower RPM below 4.0.');
    } else {
      // Unacceptable motion sickness risk zone (> 6 RPM)
      score -= 50 + (rpm - 6.0) * 15;
      zone = 'UNACCEPTABLE';
      vestibularRisk = 'CRITICAL';
      rpmEval = `CRITICAL: RPM ${rpm.toFixed(2)} exceeds 6.0 RPM upper limit! High risk of severe nausea and canal cross-coupling.`;
      recommendations.push('REDUCE RPM IMMEDIATELY. Increase radius to maintain target gravity.');
    }

    // 2. Evaluate Gravity Level (G Fraction)
    if (gravityFractionG < COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G) {
      score -= 15;
      recommendations.push(`Artificial gravity (${gravityFractionG.toFixed(2)}g) is below preferred 0.3g threshold for bone mineral preservation.`);
    } else if (gravityFractionG > COMFORT_LIMITS.GRAVITY_MAX_PREFERRED_G) {
      score -= 10;
      recommendations.push(`Artificial gravity (${gravityFractionG.toFixed(2)}g) exceeds 1.2g Earth maximum.`);
    }

    // 3. Evaluate Gravity Gradient (Head-to-foot hydrostatic ratio)
    let gradEval = `Gravity gradient ${(gravityGradientRatio * 100).toFixed(1)}% is compliant with NASA-STD-3001 (< 15%).`;
    if (gravityGradientRatio > COMFORT_LIMITS.MAX_GRAVITY_GRADIENT_RATIO) {
      score -= 20;
      if (zone === 'OPTIMAL') zone = 'ACCEPTABLE';
      gradEval = `WARNING: Head-to-foot gravity gradient ${(gravityGradientRatio * 100).toFixed(1)}% exceeds 15% comfort threshold.`;
      recommendations.push('Increase habitat radius to flatten hydrostatic head-to-foot gradient.');
    }

    // Final Score Clamping
    score = Math.max(0, Math.min(100, Math.round(score)));

    if (score >= 85 && zone !== 'UNACCEPTABLE') {
      zone = 'OPTIMAL';
    } else if (score >= 65 && zone !== 'UNACCEPTABLE') {
      zone = 'ACCEPTABLE';
    } else if (score >= 40 && zone !== 'UNACCEPTABLE') {
      zone = 'ELEVATED_RISK';
    } else {
      zone = 'UNACCEPTABLE';
    }

    return {
      zone,
      score,
      rpmEvaluation: rpmEval,
      gradientEvaluation: gradEval,
      vestibularNauseaRisk: vestibularRisk,
      recommendations,
    };
  }
}
