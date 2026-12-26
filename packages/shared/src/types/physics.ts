import { z } from 'zod';

/** Input parameters required to execute an artificial gravity physics simulation */
export const HabitatPhysicsInputSchema = z.object({
  /** Habitat outer rim radius (meters) */
  radiusMeters: z.number().positive().min(5).max(5000),
  /** Angular rotation speed in Revolutions Per Minute (RPM) */
  rpm: z.number().positive().min(0.1).max(20),
  /** Human subject height in meters (default 1.83m) */
  crewHeightMeters: z.number().positive().default(1.83),
  /** Structural material key */
  materialKey: z.string().default('CARBON_FIBER_COMPOSITE'),
  /** Number of structural tethers/spokes supporting outer ring */
  spokeCount: z.number().int().min(2).max(32).default(4),
  /** Module dry payload mass (metric tons) */
  payloadMassTons: z.number().positive().default(500),
  /** Crew capacity (persons) used for life-support sizing */
  crewCapacity: z.number().int().min(1).max(100000).default(8),
  /** Pressurised decks stacked in the ring cross-section (3.5 m each); sets the ring tube radius */
  deckCount: z.number().int().min(1).max(40).default(3),
  /** Pressure hull wall thickness (cm) */
  hullThicknessCm: z.number().positive().min(1).max(500).default(15),
  /** Deployed solar array area (m^2) */
  solarPanelAreaSqM: z.number().min(0).max(5_000_000).default(2400),
  /** Internal cabin pressure (kPa) */
  cabinPressureKPa: z.number().min(10).max(200).default(101.325),
});

export type HabitatPhysicsInput = z.infer<typeof HabitatPhysicsInputSchema>;

/** Bio-Comfort Status Assessment Classification */
export type ComfortZone = 'OPTIMAL' | 'ACCEPTABLE' | 'ELEVATED_RISK' | 'UNACCEPTABLE';

/** Output analysis results computed deterministically by the Physics Engine */
export interface HabitatPhysicsOutput {
  /** Input parameters reflected */
  inputs: HabitatPhysicsInput;
  /** Angular velocity in radians per second (rad/s) */
  angularVelocityRadSec: number;
  /** Tangential velocity at outer rim (m/s) */
  tangentialVelocityMs: number;
  /** Centrifugal acceleration at rim (m/s^2) */
  centrifugalAccelMs2: number;
  /** Centrifugal acceleration relative to Earth g (1.0 = 9.80665 m/s^2) */
  gravityFractionG: number;
  /** Centrifugal acceleration at crew head level (m/s^2) */
  headLevelGravityFractionG: number;
  /** Head-to-foot gravity gradient delta ratio ( (g_feet - g_head) / g_feet ) */
  gravityGradientRatio: number;
  /** Coriolis acceleration vector intensity per 1 m/s walking speed (m/s^2) */
  coriolisRatioPerMs: number;
  /** Structural hoop stress experienced by outer ring (MPa) */
  hoopStressMPa: number;
  /** Tether tension per spoke under centripetal mass load (Kilonewtons) */
  tetherTensionKN: number;
  /** Structural safety margin factor */
  safetyMarginFactor: number;
  /** Bio-astronautics comfort assessment based on NASA-STD-3001 */
  comfort: {
    zone: ComfortZone;
    score: number; // 0 to 100
    rpmStatus: string;
    gradientStatus: string;
    coriolisDiscomfortNotice?: string;
  };
  /** Estimated annual energy consumption to maintain rotation against bearing/magnetic friction (kW) */
  maintenancePowerKW: number;
}
