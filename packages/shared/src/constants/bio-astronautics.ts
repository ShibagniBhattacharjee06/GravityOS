/**
 * Bio-Astronautic and Physical Constants for Artificial Gravity Habitats
 * Adheres to NASA-STD-3001 Vol 2 & Human Integration Design Handbook (HIDH).
 */

/** Standard Earth Gravity Acceleration (m/s^2) */
export const STANDARD_EARTH_GRAVITY = 9.80665;

/** Standard Mars Surface Gravity (m/s^2) ~0.38g */
export const MARS_GRAVITY = 3.72076;

/** Standard Moon Surface Gravity (m/s^2) ~0.166g */
export const LUNAR_GRAVITY = 1.625;

/** Vestibular & Motion Sickness Comfort Limits (NASA-STD-3001) */
export const COMFORT_LIMITS = {
  /** Optimal maximum rotation rate (RPM) for un-adapted crew members */
  RPM_OPTIMAL_MAX: 4.0,
  /** Maximum upper threshold (RPM) for highly adapted crew with minimal cross-coupling discomfort */
  RPM_ABSOLUTE_MAX: 6.0,
  /** Minimum rotation rate (RPM) below which radius becomes excessively large for low-g habitats */
  RPM_MIN_RECOMMENDED: 1.0,
  
  /** Preferred target artificial gravity range (Earth g fraction) */
  GRAVITY_MIN_PREFERRED_G: 0.3,
  GRAVITY_OPTIMAL_G: 1.0,
  GRAVITY_MAX_PREFERRED_G: 1.2,

  /** Maximum allowable head-to-foot gravity gradient ratio (delta g / g_feet) */
  MAX_GRAVITY_GRADIENT_RATIO: 0.15, // 15% max variation head-to-foot for comfort

  /** Human standing height assumption for gradient calculation (meters) */
  STANDARD_HUMAN_HEIGHT_M: 1.83,
};

/** Structural Material Yield & Density Specifications */
export interface StructuralMaterial {
  name: string;
  densityKgM3: number; // kg/m^3
  yieldStrengthMPa: number; // MPa
  safetyFactor: number;
}

export const STRUCTURAL_MATERIALS: Record<string, StructuralMaterial> = {
  CARBON_FIBER_COMPOSITE: {
    name: 'Carbon Fiber Composite (T1000g)',
    densityKgM3: 1600,
    yieldStrengthMPa: 3500,
    safetyFactor: 2.0,
  },
  TITANIUM_GRADE_5: {
    name: 'Titanium Ti-6Al-4V',
    densityKgM3: 4430,
    yieldStrengthMPa: 880,
    safetyFactor: 1.5,
  },
  ALUMINUM_LITHIUM_2195: {
    name: 'Aluminum-Lithium 2195',
    densityKgM3: 2710,
    yieldStrengthMPa: 580,
    safetyFactor: 1.5,
  },
  KEVLAR_29: {
    name: 'Kevlar 29 Tether Fiber',
    densityKgM3: 1440,
    yieldStrengthMPa: 2900,
    safetyFactor: 2.5,
  },
};
