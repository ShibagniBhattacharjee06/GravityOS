export interface AgencyRuleSet {
  agencyKey: 'NASA_STD_3001' | 'ESA_BIO_ASTRONAUTICS' | 'COMMERCIAL_SPACE_HABITAT';
  name: string;
  maxOptimalRpm: number;
  maxAbsoluteRpm: number;
  minPreferredGravityG: number;
  maxPreferredGravityG: number;
  maxGravityGradientRatio: number;
  minStructuralSafetyFactor: number;
}

export const AGENCY_RULE_SETS: Record<string, AgencyRuleSet> = {
  NASA_STD_3001: {
    agencyKey: 'NASA_STD_3001',
    name: 'NASA-STD-3001 Vol 2 Human Integration Standards',
    maxOptimalRpm: 4.0,
    maxAbsoluteRpm: 6.0,
    minPreferredGravityG: 0.3,
    maxPreferredGravityG: 1.2,
    maxGravityGradientRatio: 0.15, // 15%
    minStructuralSafetyFactor: 1.5,
  },
  ESA_BIO_ASTRONAUTICS: {
    agencyKey: 'ESA_BIO_ASTRONAUTICS',
    name: 'ESA Bio-Astronautics Guidelines (ESA-ECLSS-AG-2023)',
    maxOptimalRpm: 3.5,
    maxAbsoluteRpm: 5.5,
    minPreferredGravityG: 0.38, // Mars baseline focus
    maxPreferredGravityG: 1.0,
    maxGravityGradientRatio: 0.12, // 12% stricter
    minStructuralSafetyFactor: 2.0,
  },
  COMMERCIAL_SPACE_HABITAT: {
    agencyKey: 'COMMERCIAL_SPACE_HABITAT',
    name: 'Commercial Space Habitat Orbital Baseline',
    maxOptimalRpm: 5.0,
    maxAbsoluteRpm: 7.0,
    minPreferredGravityG: 0.25,
    maxPreferredGravityG: 1.3,
    maxGravityGradientRatio: 0.18,
    minStructuralSafetyFactor: 1.4,
  },
};

export class RuleEngine {
  static getRuleSet(agencyKey?: string): AgencyRuleSet {
    return AGENCY_RULE_SETS[agencyKey || 'NASA_STD_3001'] || AGENCY_RULE_SETS.NASA_STD_3001;
  }
}
