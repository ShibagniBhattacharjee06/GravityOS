import express, { Request, Response } from 'express';
import { HabitatPhysicsInputSchema } from '@gravityos/shared';
import { SimulationOrchestrator } from './core/orchestrator.js';
import { ReportBuilder, ExportFormat } from './core/report-builder.js';
import { UnitSystem } from './core/units.js';
import { SimulationJobQueue } from './core/job-queue.js';
import { OptimizationOrchestrator } from './core/optimizer-interface.js';
import { ScenarioManager } from './core/scenario-manager.js';
import { HabitatAnalyzer } from './core/habitat-analyzer.js';
import { synthesize } from './core/mission-synthesizer.js';
import { DESTINATIONS } from './core/destinations.js';
import { simulateSpoof } from './core/security.js';
import { z } from 'zod';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4001;
const optimizerOrchestrator = new OptimizationOrchestrator();

// System Health Check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'HEALTHY',
    service: 'GravityOS Physics & Human Factors Engine',
    architecture: 'InputValidator -> RuleEngine -> MultiModuleCore -> ExplainabilityEngine -> OutputValidator -> ReportBuilder',
    capabilities: ['Synchronous Simulation', 'Asynchronous Job Queue', 'Multi-Unit Conversions', 'Pluggable Solvers'],
    timestamp: new Date().toISOString(),
  });
});

// Synchronous Master Simulation Endpoint (Formatted via ReportBuilder)
app.post('/api/v1/physics/simulate', (req: Request, res: Response) => {
  try {
    const validatedInput = HabitatPhysicsInputSchema.parse(req.body);
    const agencyKey = (req.query.agency as string) || 'NASA_STD_3001';
    const format = ((req.query.format as string)?.toUpperCase() as ExportFormat) || 'JSON';
    const unitSystem = ((req.query.units as string)?.toUpperCase() as UnitSystem) || 'SI_METRIC';

    const rawReport = SimulationOrchestrator.runSimulation(validatedInput, agencyKey);
    const formattedOutput = ReportBuilder.formatReport(rawReport, format, unitSystem);

    if (format === 'CSV') {
      res.setHeader('Content-Type', 'text/csv');
      return res.status(200).send(formattedOutput);
    }

    const httpStatus = rawReport.status === 'INVALID_INPUT' ? 400 : 200;
    return res.status(httpStatus).json(formattedOutput);
  } catch (err: any) {
    return res.status(400).json({
      status: 'INVALID_INPUT',
      warnings: [err.message || 'Payload validation failed.'],
      metrics: [],
      recommendations: ['Provide valid input parameters.'],
      confidence: 0,
      timestamp: new Date().toISOString(),
    });
  }
});

// Full habitat analysis (physics + power + shielding + design checks)
app.post('/api/v1/physics/habitat', (req: Request, res: Response) => {
  const parsed = HabitatPhysicsInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_INPUT', details: parsed.error.issues });
  }
  try {
    return res.status(200).json(HabitatAnalyzer.analyze(parsed.data));
  } catch (err: any) {
    return res.status(400).json({ error: 'INVALID_INPUT', details: err.message });
  }
});

// Destination catalogue
app.get('/api/v1/physics/destinations', (_req: Request, res: Response) => {
  res.json(Object.values(DESTINATIONS));
});

// Mission-driven design synthesis with failure pre-mortem
app.post('/api/v1/physics/synthesize', (req: Request, res: Response) => {
  try {
    return res.status(200).json(synthesize(req.body));
  } catch (err: any) {
    return res.status(400).json({ error: 'INVALID_INPUT', details: err.issues ?? err.message });
  }
});

// Physics-consistency spoof detector demo (replay attack on the RPM sensor)
const SpoofSchema = z.object({
  rpm: z.number().min(0.5).max(10),
  radiusMeters: z.number().min(5).max(5000),
  attackStart: z.number().int().min(10).max(300).default(100),
  driftPerStep: z.number().min(0.0005).max(0.05).default(0.004),
  steps: z.number().int().min(50).max(600).default(300),
  seed: z.number().int().default(7),
});
app.post('/api/v1/security/spoof-sim', (req: Request, res: Response) => {
  const p = SpoofSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'INVALID_INPUT', details: p.error.issues });
  const unsafe = Math.min(Math.sqrt(2.5), 6 / p.data.rpm); // tether SF 2.5 and 6 RPM ceiling
  return res.json(simulateSpoof(p.data, unsafe));
});

// Asynchronous Simulation Job Endpoint (Submits task to background queue)
app.post('/api/v1/physics/jobs', (req: Request, res: Response) => {
  try {
    const validatedInput = HabitatPhysicsInputSchema.parse(req.body);
    const agencyKey = (req.query.agency as string) || 'NASA_STD_3001';

    const job = SimulationJobQueue.submitJob(validatedInput, agencyKey);
    return res.status(202).json({
      message: 'Simulation job submitted successfully.',
      jobId: job.jobId,
      status: job.status,
      checkStatusUrl: `/api/v1/physics/jobs/${job.jobId}`,
    });
  } catch (err: any) {
    return res.status(400).json({ error: 'INVALID_JOB_INPUT', details: err.message });
  }
});

// Poll Async Simulation Job Status
app.get('/api/v1/physics/jobs/:jobId', (req: Request, res: Response) => {
  const job = SimulationJobQueue.getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'JOB_NOT_FOUND', jobId: req.params.jobId });
  }

  const format = ((req.query.format as string)?.toUpperCase() as ExportFormat) || 'JSON';
  const unitSystem = ((req.query.units as string)?.toUpperCase() as UnitSystem) || 'SI_METRIC';

  if (job.status === 'COMPLETED' && job.report) {
    const formattedReport = ReportBuilder.formatReport(job.report, format, unitSystem);
    return res.status(200).json({
      jobId: job.jobId,
      status: job.status,
      report: formattedReport,
    });
  }

  return res.status(200).json({
    jobId: job.jobId,
    status: job.status,
    createdAt: job.createdAt,
  });
});

// Pluggable Design Optimization Endpoint
app.post('/api/v1/physics/optimize', (req: Request, res: Response) => {
  try {
    const algorithm = (req.query.algorithm as string) || 'ANALYTICAL_GRADIENT';
    const result = optimizerOrchestrator.solve(req.body, algorithm);
    return res.status(200).json({
      success: true,
      algorithmUsed: algorithm,
      optimization: result,
    });
  } catch (err: any) {
    return res.status(400).json({ success: false, error: 'OPTIMIZATION_FAILED', details: err.message });
  }
});

// Scenario Comparison Endpoint
app.post('/api/v1/physics/compare-scenarios', (req: Request, res: Response) => {
  try {
    const scenarios = req.body.scenarios;
    if (!Array.isArray(scenarios) || scenarios.length === 0) {
      return res.status(400).json({ error: 'Array of scenarios is required.' });
    }
    const report = ScenarioManager.compareScenarios(scenarios);
    return res.status(200).json(report);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

if (process.env.NODE_ENV !== 'test') app.listen(PORT, () => {
  console.log(`[Physics & Human Factors Engine] Master Server Online on port ${PORT}`);
});
