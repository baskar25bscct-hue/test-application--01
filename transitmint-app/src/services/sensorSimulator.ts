import { RefrigeratorUnit, TempAlert } from '../data/mockRefrigerators';
import {
  formatCurrentDate,
  formatCurrentTime,
  TemperatureLog,
} from '../data/mockTemperatureLogs';
import { classifyTemperature, inferRuleForUnit } from '../utils/safetyRules';

export type SimulationScenario = 'normal' | 'warning' | 'critical' | 'random';

export interface SimulatedSensorResult {
  updatedUnit: RefrigeratorUnit;
  logEntry: TemperatureLog;
  alert?: TempAlert;
}

function round1(val: number): number {
  return Number(val.toFixed(1));
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function generateSimulatedReading(
  unit: RefrigeratorUnit,
  scenario: SimulationScenario = 'random'
): SimulatedSensorResult {
  const effectiveScenario: Exclude<SimulationScenario, 'random'> =
    scenario === 'random'
      ? (['normal', 'normal', 'warning', 'critical'][
          Math.floor(Math.random() * 4)
        ] as Exclude<SimulationScenario, 'random'>)
      : scenario;

  const rule = inferRuleForUnit(unit.name);
  let nextTempC: number;
  let nextDoor: 'Closed' | 'Open' = 'Closed';
  let note: string;

  if (effectiveScenario === 'normal') {
    nextTempC = round1(randomBetween(unit.minSafeC + 0.3, unit.maxSafeC - 0.3));
    note = 'Simulated sensor check: nominal safe range.';
  } else if (effectiveScenario === 'warning') {
    nextTempC = round1(unit.maxSafeC + randomBetween(0.3, 1.0));
    nextDoor = Math.random() > 0.5 ? 'Open' : 'Closed';
    note = 'Simulated warning: slight upward temperature drift.';
  } else {
    nextTempC = round1(unit.maxSafeC + randomBetween(1.8, 3.8));
    nextDoor = 'Open';
    note = 'Simulated critical event: sustained warm spike, inspect immediately.';
  }

  const nextHumidity = Math.max(
    30,
    Math.min(85, Math.round(unit.humidityPct + randomBetween(-4, 5)))
  );

  const classification = classifyTemperature(nextTempC, rule);
  const nowId = Date.now();

  const updatedUnit: RefrigeratorUnit = {
    ...unit,
    currentTempC: nextTempC,
    humidityPct: nextHumidity,
    doorStatus: nextDoor,
    status: classification.status,
    lastUpdated: 'Just now',
    recentTempsC: [...unit.recentTempsC.slice(-5), nextTempC],
  };

  const logEntry: TemperatureLog = {
    id: `sim-log-${nowId}-${Math.floor(Math.random() * 999)}`,
    unitId: unit.id,
    unitName: unit.name,
    temperatureC: nextTempC,
    recordedDate: formatCurrentDate(),
    recordedTime: formatCurrentTime(),
    notes: note,
    status: classification.status,
    createdAt: nowId,
  };

  const alert: TempAlert | undefined =
    classification.status === 'Normal'
      ? undefined
      : {
          id: `sim-al-${nowId}-${Math.floor(Math.random() * 999)}`,
          unitId: unit.id,
          unitName: unit.name,
          severity: classification.status === 'Critical' ? 'Critical' : 'Warning',
          message: `Sensor reading ${nextTempC.toFixed(1)}°C — ${classification.reason}`,
          timeAgo: 'Just now',
          acknowledged: false,
        };

  return { updatedUnit, logEntry, alert };
}
