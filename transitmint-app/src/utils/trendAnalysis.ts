import { TemperatureLog } from '../data/mockTemperatureLogs';

export type TrendDirection = 'Rising' | 'Falling' | 'Stable';

export interface TrendSummary {
  avgTempC: number;
  minTempC: number;
  maxTempC: number;
  deltaC: number;
  trendDirection: TrendDirection;
  safePct: number;
  insight: string;
}

export function computeTrendSummary(logs: TemperatureLog[]): TrendSummary | null {
  if (logs.length === 0) return null;

  const sorted = [...logs].sort((a, b) => a.createdAt - b.createdAt);
  const temps = sorted.map((l) => l.temperatureC);
  const minTempC = Math.min(...temps);
  const maxTempC = Math.max(...temps);
  const avgTempC = temps.reduce((acc, t) => acc + t, 0) / temps.length;

  const first = temps[0];
  const last = temps[temps.length - 1];
  const deltaC = Number((last - first).toFixed(1));

  let trendDirection: TrendDirection = 'Stable';
  if (deltaC >= 0.5) trendDirection = 'Rising';
  else if (deltaC <= -0.5) trendDirection = 'Falling';

  const safeCount = sorted.filter((l) => l.status === 'Normal').length;
  const safePct = Math.round((safeCount / sorted.length) * 100);

  let insight = `Temperatures stayed stable around ${avgTempC.toFixed(1)}°C (${safePct}% safe readings).`;
  if (trendDirection === 'Rising') {
    insight = `Warming trend of +${deltaC.toFixed(1)}°C detected across this period. Inspect cooling efficiency if drift continues.`;
  } else if (trendDirection === 'Falling') {
    insight = `Cooling trend of ${deltaC.toFixed(1)}°C detected across this period. Monitor to prevent over-cooling.`;
  }

  return {
    avgTempC,
    minTempC,
    maxTempC,
    deltaC,
    trendDirection,
    safePct,
    insight,
  };
}
