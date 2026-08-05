import express, { Request, Response } from 'express';
import { HabitatPhysicsInputSchema } from '@gravityos/shared';
import { SimulationOrchestrator } from './core/orchestrator.js';
import { ReportBuilder, ExportFormat } from './core/report-builder.js';
import { UnitSystem } from './core/units.js';
import { SimulationJobQueue } from './core/job-queue.js';
import { OptimizationOrchestrator } from './core/optimizer-interface.js';
import { ScenarioManager } from './core/scenario-manager.js';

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

app.listen(PORT, () => {
  console.log(`[Physics & Human Factors Engine] Master Server Online on port ${PORT}`);
});
