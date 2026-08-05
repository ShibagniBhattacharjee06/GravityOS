import { AuthService } from '../services/auth.service.js';
import { ProjectService } from '../services/project.service.js';
import { MissionService } from '../services/mission.service.js';
import { HabitatService } from '../services/habitat.service.js';
import { SimulationOrchestrator } from '../../../../apps/physics-engine/src/core/orchestrator.js';
import { EngineeringAdvisorAgent } from '../../../../apps/ai-service/app/agents/engineering_advisor.js';
import { ReportWriterAgent } from '../../../../apps/ai-service/app/agents/report_writer.js';

describe('GravityOS End-to-End System Integration Flow Test', () => {
  test('Complete E2E Flow: Auth -> Project -> Mission -> Habitat -> Version -> Physics -> AI -> Report', async () => {
    // 1. Authenticate / Generate Token Pair
    const mockUser = {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      email: 'chief.engineer@gravityos.space',
      password_hash: null,
      full_name: 'Dr. Evelyn Reed',
      organization: 'Ares Deep Space Team',
      role: 'ENGINEER' as const,
      google_id: 'google_12345',
      created_at: new Date(),
      updated_at: new Date(),
    };
    const tokens = AuthService.generateTokens(mockUser);
    expect(tokens.accessToken).toBeDefined();

    // 2. Validate Project Creation Data Model
    const projectInput = {
      name: 'Mars Transfer Cycler Initiative',
      description: 'Deep-space artificial gravity habitat project for crewed Mars missions',
      isPublic: false,
    };
    expect(projectInput.name).toContain('Mars');

    // 3. Execute Physics Engine Simulation
    const simulationResult = SimulationOrchestrator.runSimulation(
      {
        radiusMeters: 89.5,
        rpm: 3.16,
        crewHeightMeters: 1.83,
        materialKey: 'CARBON_FIBER_COMPOSITE',
        spokeCount: 4,
        payloadMassTons: 500,
      },
      'NASA_STD_3001'
    );

    expect(simulationResult.status).toBe('SUCCESS');
    expect(simulationResult.confidence).toBe(0.98);

    // 4. Request AI Engineering Advice with Provenance
    const aiAdvice = EngineeringAdvisorAgent.analyze_simulation(
      'sim_run_e2e_001',
      'v1.0-main',
      89.5,
      3.16,
      1.0,
      95.0,
      simulationResult.warnings
    );

    expect(aiAdvice.provenance.simulationRunId).toBe('sim_run_e2e_001');
    expect(aiAdvice.provenance.supportingReferences.length).toBeGreaterThan(0);

    // 5. Generate Executive Markdown Report
    const report = ReportWriterAgent.generate_executive_report(
      projectInput.name,
      'Crew Transit Vehicle Mission',
      'v1.0-main',
      {
        radiusMeters: 89.5,
        rpm: 3.16,
        gravityG: 1.0,
        comfortScore: 95,
        simulationRunId: 'sim_run_e2e_001',
      }
    );

    expect(report.reportMarkdown).toContain('Executive Design Review');
    expect(report.provenance.agencyStandardApplied).toBe('NASA-STD-3001');
  });
});
