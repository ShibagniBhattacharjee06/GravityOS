import { CreateMissionSchema } from '../schemas/mission.schema.js';
import { CreateHabitatSchema, CreateHabitatVersionSchema } from '../schemas/habitat.schema.js';

describe('Mission & Habitat CRUD Schemas Unit Tests', () => {
  test('CreateMissionSchema validates valid mission payload', () => {
    const payload = {
      projectId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      name: 'Mars Crew Transit Habitat Mission',
      missionType: 'CREW_HABITAT',
      description: 'Primary crew transit vehicle between Earth and Mars orbit',
      targetLaunchYear: 2032,
    };

    const parsed = CreateMissionSchema.parse(payload);
    expect(parsed.name).toBe('Mars Crew Transit Habitat Mission');
    expect(parsed.missionType).toBe('CREW_HABITAT');
    expect(parsed.targetLaunchYear).toBe(2032);
  });

  test('CreateHabitatVersionSchema validates Git-style CAD version commit payload', () => {
    const payload = {
      commitMessage: 'v2.0 Increased outer radius to 120m to reduce RPM below 3.0',
      radiusMeters: 120.0,
      rpm: 2.73,
      deckCount: 3,
      spokeCount: 6,
      crewCapacity: 24,
      materialKey: 'CARBON_FIBER_COMPOSITE',
      payloadMassTons: 850.0,
    };

    const parsed = CreateHabitatVersionSchema.parse(payload);
    expect(parsed.radiusMeters).toBe(120.0);
    expect(parsed.commitMessage).toContain('v2.0');
  });
});
