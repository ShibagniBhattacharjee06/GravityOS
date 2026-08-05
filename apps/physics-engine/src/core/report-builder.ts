import { ComprehensiveSimulationReport } from './orchestrator.js';
import { UnitConverter, UnitSystem } from './units.js';

export type ExportFormat = 'JSON' | 'CSV' | 'AI_SUMMARY' | 'EXECUTIVE';

export class ReportBuilder {
  /** Formats simulation result according to requested presentation format and unit system */
  static formatReport(
    report: ComprehensiveSimulationReport,
    format: ExportFormat = 'JSON',
    unitSystem: UnitSystem = 'SI_METRIC'
  ): any {
    // 1. Apply Unit System Conversions
    const convertedMetrics = report.metrics.map((m) =>
      UnitConverter.convert(m.metric, m.value, unitSystem)
    );

    if (format === 'JSON') {
      return {
        ...report,
        unitSystem,
        metrics: convertedMetrics,
      };
    }

    if (format === 'CSV') {
      let csv = 'Metric,Value,Unit,Original_SI_Value,Original_SI_Unit\n';
      convertedMetrics.forEach((m) => {
        csv += `${m.metric},${m.value},${m.unit},${m.originalSiValue},${m.originalSiUnit}\n`;
      });
      return csv;
    }

    if (format === 'AI_SUMMARY') {
      return {
        summaryPromptContext: {
          status: report.status,
          ruleSetApplied: report.ruleSetApplied,
          keyMetrics: convertedMetrics.reduce((acc: any, curr) => {
            acc[curr.metric] = `${curr.value} ${curr.unit}`;
            return acc;
          }, {}),
          warnings: report.warnings,
          recommendations: report.recommendations,
          explanations: report.explanations.map((e) => e.reason),
        },
      };
    }

    if (format === 'EXECUTIVE') {
      return {
        title: 'GravityOS Artificial Gravity Mission Feasibility Executive Report',
        agencyStandard: report.ruleSetApplied,
        status: report.status,
        overallComfortScore: `${report.rawSimulation?.humanFactorsModule?.score || 0}/100`,
        keyTakeaway: report.engineeringNotes,
        criticalWarnings: report.warnings,
        actionableRecommendations: report.recommendations,
        timestamp: report.timestamp,
      };
    }

    return report;
  }
}
