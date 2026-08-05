export type UnitSystem = 'SI_METRIC' | 'IMPERIAL' | 'CUSTOM';

export interface ConvertedMetric {
  metric: string;
  value: number;
  unit: string;
  originalSiValue: number;
  originalSiUnit: string;
}

export class UnitConverter {
  /**
   * Converts SI values to Imperial or specified Unit System
   */
  static convert(metric: string, value: number, targetSystem: UnitSystem): ConvertedMetric {
    if (targetSystem === 'SI_METRIC') {
      return { metric, value, unit: this.getSiUnit(metric), originalSiValue: value, originalSiUnit: this.getSiUnit(metric) };
    }

    if (targetSystem === 'IMPERIAL') {
      switch (metric) {
        case 'radius':
        case 'crew_height':
          return { metric, value: Number((value * 3.28084).toFixed(2)), unit: 'ft', originalSiValue: value, originalSiUnit: 'm' };
        case 'tangential_velocity':
          return { metric, value: Number((value * 2.23694).toFixed(2)), unit: 'mph', originalSiValue: value, originalSiUnit: 'm/s' };
        case 'hoop_stress':
          return { metric, value: Number((value * 145.038).toFixed(2)), unit: 'psi', originalSiValue: value, originalSiUnit: 'MPa' };
        case 'tether_tension':
          return { metric, value: Number((value * 224.809).toFixed(2)), unit: 'lbf', originalSiValue: value, originalSiUnit: 'kN' };
        case 'spin_up_energy':
          return { metric, value: Number((value * 0.277778).toFixed(2)), unit: 'kWh', originalSiValue: value, originalSiUnit: 'MJ' };
        default:
          return { metric, value, unit: this.getSiUnit(metric), originalSiValue: value, originalSiUnit: this.getSiUnit(metric) };
      }
    }

    return { metric, value, unit: this.getSiUnit(metric), originalSiValue: value, originalSiUnit: this.getSiUnit(metric) };
  }

  private static getSiUnit(metric: string): string {
    const unitsMap: Record<string, string> = {
      gravity: 'g',
      rpm: 'rpm',
      radius: 'm',
      tangential_velocity: 'm/s',
      gravity_gradient: '%',
      hoop_stress: 'MPa',
      tether_tension: 'kN',
      safety_margin: 'factor',
      comfort_score: 'score',
      bearing_friction_power: 'kW',
      spin_up_energy: 'MJ',
    };
    return unitsMap[metric] || 'units';
  }
}
