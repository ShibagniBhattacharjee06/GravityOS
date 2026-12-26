/**
 * Destination environment catalogue. Values are planning-level figures taken from
 * published measurements; they are approximations and must be verified before use in a real study.
 */
export type DestinationId = 'LEO' | 'DEEP_SPACE_TRANSIT' | 'MOON_SURFACE' | 'MARS_SURFACE';

export interface Destination {
  id: DestinationId;
  name: string;
  kind: 'ORBITAL' | 'SURFACE';
  /** Natural gravity at the destination, in g (0 for free-fall). */
  naturalG: number;
  /** Mean solar irradiance (W/m^2). */
  solarFluxWm2: number;
  /** Galactic cosmic ray dose equivalent behind negligible shielding (mSv/day). */
  dailyDoseMSv: number;
  /** Continuous sunlit / dark hours per cycle (drives battery sizing). */
  litHours: number;
  darkHours: number;
  /** Fraction of normal solar output left during a regional dust storm (1 = no dust). */
  stormSolarFactor: number;
  /** Effective radiative sink temperature for radiators (K). */
  sinkTempK: number;
  /** Illustrative multiplier on $/kg for delivering mass here, relative to low Earth orbit. */
  deliveryCostMultiplier: number;
  hazards: string[];
  sources: string[];
}

export const DESTINATIONS: Record<DestinationId, Destination> = {
  LEO: {
    id: 'LEO', name: 'Low Earth Orbit station', kind: 'ORBITAL', naturalG: 0,
    solarFluxWm2: 1361, dailyDoseMSv: 0.6, litHours: 1.03, darkHours: 0.58, stormSolarFactor: 1,
    sinkTempK: 230, deliveryCostMultiplier: 1,
    hazards: ['35-minute eclipse every 92-minute orbit', 'Micrometeoroid and debris strikes', 'Bone loss in free-fall'],
    sources: ['ISS dosimetry, about 0.5 to 0.7 mSv/day'],
  },
  DEEP_SPACE_TRANSIT: {
    id: 'DEEP_SPACE_TRANSIT', name: 'Deep-space transit (Earth to Mars cruise)', kind: 'ORBITAL', naturalG: 0,
    solarFluxWm2: 1100, dailyDoseMSv: 1.84, litHours: 24, darkHours: 0, stormSolarFactor: 1,
    sinkTempK: 150, deliveryCostMultiplier: 1.5,
    hazards: ['Unshielded cosmic radiation for months', 'Solar particle events', 'Months of free-fall'],
    sources: ['MSL RAD cruise measurement, about 1.84 mSv/day (Zeitlin et al., Science 2013)'],
  },
  MOON_SURFACE: {
    id: 'MOON_SURFACE', name: 'Moon surface', kind: 'SURFACE', naturalG: 0.166,
    solarFluxWm2: 1361, dailyDoseMSv: 1.37, litHours: 354, darkHours: 354, stormSolarFactor: 1,
    sinkTempK: 250, deliveryCostMultiplier: 10,
    hazards: ['14-day lunar night with no sunlight', 'Abrasive electrostatic dust', 'Extreme day/night temperature swing', 'No atmospheric radiation shielding'],
    sources: ['Chang\'e-4 lander dosimetry, about 1.37 mSv/day (Zhang et al., Sci. Adv. 2020)'],
  },
  MARS_SURFACE: {
    id: 'MARS_SURFACE', name: 'Mars surface', kind: 'SURFACE', naturalG: 0.378,
    solarFluxWm2: 590, dailyDoseMSv: 0.67, litHours: 12.3, darkHours: 12.3, stormSolarFactor: 0.1,
    sinkTempK: 210, deliveryCostMultiplier: 25,
    hazards: ['Dust storms can cut solar output by about 90% or more for weeks', 'Thin atmosphere gives little radiation shielding', 'Perchlorate-laden dust', 'Long communication delay'],
    sources: ['MSL RAD surface measurement, about 0.64 to 0.67 mSv/day (Hassler et al., Science 2014)'],
  },
};
