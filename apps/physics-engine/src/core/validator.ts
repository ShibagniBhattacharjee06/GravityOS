import { HabitatPhysicsInput } from '@gravityos/shared';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class PhysicsValidator {
  /** Input Validation Layer */
  static validateInput(input: HabitatPhysicsInput): ValidationResult {
    const errors: string[] = [];

    if (!input.radiusMeters || input.radiusMeters <= 0) {
      errors.push('Habitat radius must be a positive non-zero number.');
    }
    if (input.radiusMeters < 5.0 || input.radiusMeters > 2000.0) {
      errors.push('Habitat radius must be between 5.0 meters and 2000.0 meters.');
    }
    if (!input.rpm || input.rpm <= 0) {
      errors.push('Rotation speed RPM must be a positive non-zero number.');
    }
    if (input.rpm < 0.1 || input.rpm > 20.0) {
      errors.push('Rotation speed RPM must be between 0.1 RPM and 20.0 RPM.');
    }
    if (input.crewHeightMeters && (input.crewHeightMeters < 1.0 || input.crewHeightMeters > 2.5)) {
      errors.push('Crew height must be between 1.0m and 2.5m.');
    }
    if (input.spokeCount && (input.spokeCount < 2 || input.spokeCount > 32)) {
      errors.push('Spoke count must be an integer between 2 and 32.');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /** Output Validation Layer */
  static validateOutput(gravityG: number, hoopStressMPa: number): ValidationResult {
    const errors: string[] = [];

    if (isNaN(gravityG) || !isFinite(gravityG)) {
      errors.push('Calculated gravity result is NaN or infinite.');
    }
    if (isNaN(hoopStressMPa) || !isFinite(hoopStressMPa)) {
      errors.push('Calculated hoop stress result is NaN or infinite.');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
