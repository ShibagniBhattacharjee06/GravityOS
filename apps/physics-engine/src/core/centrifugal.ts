import { STANDARD_EARTH_GRAVITY } from '@gravityos/shared';

export interface CentrifugalDynamicsOutput {
  angularVelocityRadSec: number;
  tangentialVelocityMs: number;
  centrifugalAccelMs2: number;
  gravityFractionG: number;
}

export class CentrifugalDynamics {
  /** Converts RPM to Angular Velocity omega (rad/s) */
  static calculateAngularVelocity(rpm: number): number {
    return (2 * Math.PI * rpm) / 60;
  }

  /** Calculates tangential velocity v = omega * r (m/s) */
  static calculateTangentialVelocity(radiusMeters: number, angularVelocityRadSec: number): number {
    return angularVelocityRadSec * radiusMeters;
  }

  /** Calculates centripetal acceleration a_c = omega^2 * r (m/s^2) */
  static calculateCentripetalAccel(radiusMeters: number, angularVelocityRadSec: number): number {
    return Math.pow(angularVelocityRadSec, 2) * radiusMeters;
  }

  /** Full Centrifugal Dynamics Solver */
  static solve(radiusMeters: number, rpm: number): CentrifugalDynamicsOutput {
    const omega = this.calculateAngularVelocity(rpm);
    const v = this.calculateTangentialVelocity(radiusMeters, omega);
    const a_c = this.calculateCentripetalAccel(radiusMeters, omega);
    const gFraction = a_c / STANDARD_EARTH_GRAVITY;

    return {
      angularVelocityRadSec: omega,
      tangentialVelocityMs: v,
      centrifugalAccelMs2: a_c,
      gravityFractionG: gFraction,
    };
  }
}
