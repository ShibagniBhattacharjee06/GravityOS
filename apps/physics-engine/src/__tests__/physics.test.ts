import { SimulationOrchestrator } from '../core/orchestrator.js';
import { ReportBuilder } from '../core/report-builder.js';
import { UnitConverter } from '../core/units.js';
import { SimulationJobQueue } from '../core/job-queue.js';

describe('Physics Engine Refactored Report & Unit Systems Tests', () => {
  test('UnitConverter converts SI meters and m/s to Imperial ft and mph', () => {
    const radiusFeet = UnitConverter.convert('radius', 100, 'IMPERIAL');
    expect(radiusFeet.unit).toBe('ft');
    expect(radiusFeet.value).toBe(328.08);

    const speedMph = UnitConverter.convert('tangential_velocity', 10, 'IMPERIAL');
    expect(speedMph.unit).toBe('mph');
    expect(speedMph.value).toBe(22.37);
  });

  test('ReportBuilder formats report to CSV and AI_SUMMARY', () => {
    const rawReport = SimulationOrchestrator.runSimulation({
      radiusMeters: 89.5,
      rpm: 3.16,
      crewHeightMeters: 1.83,
      materialKey: 'CARBON_FIBER_COMPOSITE',
      spokeCount: 4,
      payloadMassTons: 500,
    });

    const csvOutput = ReportBuilder.formatReport(rawReport, 'CSV', 'SI_METRIC');
    expect(typeof csvOutput).toBe('string');
    expect(csvOutput).toContain('Metric,Value,Unit');

    const aiSummary = ReportBuilder.formatReport(rawReport, 'AI_SUMMARY', 'SI_METRIC');
    expect(aiSummary.summaryPromptContext).toHaveProperty('keyMetrics');
  });

  test('SimulationJobQueue processes async jobs', (done) => {
    const job = SimulationJobQueue.submitJob({
      radiusMeters: 100,
      rpm: 2.5,
      crewHeightMeters: 1.83,
      materialKey: 'CARBON_FIBER_COMPOSITE',
      spokeCount: 4,
      payloadMassTons: 500,
    });

    expect(job.status).toBe('QUEUED');

    setTimeout(() => {
      const completedJob = SimulationJobQueue.getJob(job.jobId);
      expect(completedJob?.status).toBe('COMPLETED');
      expect(completedJob?.report).toBeDefined();
      done();
    }, 100);
  });
});
