import { UnitStatus } from '../data/mockRefrigerators';

export type SafetyCategory = 'chilled' | 'frozen' | 'vaccine' | 'deli';

export interface FoodSafetyRule {
  id: SafetyCategory;
  label: string;
  description: string;
  safeMinC: number;
  safeMaxC: number;
  warningMarginC: number;
}

export interface SafetyClassification {
  status: UnitStatus;
  zoneLabel: string;
  reason: string;
  deviationC: number;
  ruleLabel: string;
}

export const DEFAULT_SAFETY_RULES: FoodSafetyRule[] = [
  {
    id: 'chilled',
    label: 'Chilled Dairy & Produce',
    description: 'Standard food refrigeration to slow bacterial growth.',
    safeMinC: 0,
    safeMaxC: 4,
    warningMarginC: 1.5,
  },
  {
    id: 'deli',
    label: 'Ready-to-Eat / Deli',
    description: 'Prepared foods, salads, and cold-cut storage.',
    safeMinC: 1,
    safeMaxC: 5,
    warningMarginC: 1.0,
  },
  {
    id: 'vaccine',
    label: 'Biologics & Vaccines',
    description: 'Strict cold-chain medical storage (2°C to 8°C).',
    safeMinC: 2,
    safeMaxC: 8,
    warningMarginC: 1.0,
  },
  {
    id: 'frozen',
    label: 'Deep Frozen Foods',
    description: 'Long-term frozen meat, seafood, and dessert storage.',
    safeMinC: -22,
    safeMaxC: -18,
    warningMarginC: 2.0,
  },
];

export function inferRuleForUnit(
  unitName: string,
  rules: FoodSafetyRule[] = DEFAULT_SAFETY_RULES
): FoodSafetyRule {
  const lower = unitName.toLowerCase();
  if (lower.includes('freez') || lower.includes('frozen')) {
    return rules.find((r) => r.id === 'frozen') ?? DEFAULT_SAFETY_RULES[3];
  }
  if (lower.includes('vaccine') || lower.includes('lab') || lower.includes('med')) {
    return rules.find((r) => r.id === 'vaccine') ?? DEFAULT_SAFETY_RULES[2];
  }
  if (lower.includes('deli') || lower.includes('salad') || lower.includes('ready')) {
    return rules.find((r) => r.id === 'deli') ?? DEFAULT_SAFETY_RULES[1];
  }
  return rules.find((r) => r.id === 'chilled') ?? DEFAULT_SAFETY_RULES[0];
}

export function classifyTemperature(
  tempC: number,
  rule: FoodSafetyRule
): SafetyClassification {
  if (tempC >= rule.safeMinC && tempC <= rule.safeMaxC) {
    return {
      status: 'Normal',
      zoneLabel: 'Safe Zone',
      reason: `Within ${rule.safeMinC}°C to ${rule.safeMaxC}°C safe range.`,
      deviationC: 0,
      ruleLabel: rule.label,
    };
  }

  if (tempC > rule.safeMaxC) {
    const deviation = Number((tempC - rule.safeMaxC).toFixed(1));
    if (deviation <= rule.warningMarginC) {
      return {
        status: 'Warning',
        zoneLabel: 'Slightly Warm',
        reason: `${deviation}°C above max safe limit (${rule.safeMaxC}°C). Check door seal.`,
        deviationC: deviation,
        ruleLabel: rule.label,
      };
    }
    return {
      status: 'Critical',
      zoneLabel: 'Danger Zone (Too Warm)',
      reason: `${deviation}°C above max safe limit (${rule.safeMaxC}°C). Immediate action required.`,
      deviationC: deviation,
      ruleLabel: rule.label,
    };
  }

  const deviation = Number((rule.safeMinC - tempC).toFixed(1));
  if (deviation <= rule.warningMarginC) {
    return {
      status: 'Warning',
      zoneLabel: 'Slightly Cold',
      reason: `${deviation}°C below min safe limit (${rule.safeMinC}°C). Monitor risk of freezing.`,
      deviationC: -deviation,
      ruleLabel: rule.label,
    };
  }
  return {
    status: 'Critical',
    zoneLabel: 'Over-Cooled (Critical)',
    reason: `${deviation}°C below min safe limit (${rule.safeMinC}°C). Potential product damage.`,
    deviationC: -deviation,
    ruleLabel: rule.label,
  };
}
