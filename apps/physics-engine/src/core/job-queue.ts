import { HabitatPhysicsInput } from '@gravityos/shared';
import { SimulationOrchestrator, ComprehensiveSimulationReport } from './orchestrator.js';

export type JobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface SimulationJob {
  jobId: string;
  status: JobStatus;
  input: HabitatPhysicsInput;
  agencyKey: string;
  report?: ComprehensiveSimulationReport;
  error?: string;
  createdAt: string;
  completedAt?: string;
}

export class SimulationJobQueue {
  private static jobs: Map<string, SimulationJob> = new Map();

  /** Submits simulation task to async queue */
  static submitJob(input: HabitatPhysicsInput, agencyKey: string = 'NASA_STD_3001'): SimulationJob {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const job: SimulationJob = {
      jobId,
      status: 'QUEUED',
      input,
      agencyKey,
      createdAt: new Date().toISOString(),
    };

    this.jobs.set(jobId, job);

    // Process asynchronously on next tick / background thread
    setImmediate(() => this.processJob(jobId));

    return job;
  }

  /** Worker processor */
  private static processJob(jobId: string) {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = 'PROCESSING';

    try {
      const report = SimulationOrchestrator.runSimulation(job.input, job.agencyKey);
      job.status = 'COMPLETED';
      job.report = report;
      job.completedAt = new Date().toISOString();
    } catch (err: any) {
      job.status = 'FAILED';
      job.error = err.message || 'Simulation processing failed.';
      job.completedAt = new Date().toISOString();
    }
  }

  /** Retrieve job status and result */
  static getJob(jobId: string): SimulationJob | undefined {
    return this.jobs.get(jobId);
  }
}
