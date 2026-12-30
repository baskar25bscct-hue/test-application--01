import { Platform } from 'react-native';
import { RefrigeratorUnit } from '../data/mockRefrigerators';
import { TemperatureLog } from '../data/mockTemperatureLogs';

const DEFAULT_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8000'
    : 'http://localhost:8000';

let apiBaseUrl = DEFAULT_BASE_URL;

export function setApiBaseUrl(url: string): void {
  apiBaseUrl = url.replace(/\/$/, '');
}

export function getApiBaseUrl(): string {
  return apiBaseUrl;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 4500
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || `HTTP ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth(): Promise<{ online: boolean; url: string }> {
  try {
    const res = await requestJson<{ status: string }>('/health', { method: 'GET' }, 2500);
    return { online: res.status === 'ok', url: apiBaseUrl };
  } catch {
    return { online: false, url: apiBaseUrl };
  }
}

export async function fetchRemoteRefrigerators(): Promise<RefrigeratorUnit[]> {
  const rows = await requestJson<
    Array<{
      id: string;
      name: string;
      location: string;
      current_temp_c: number;
      target_temp_c: number;
      min_safe_c: number;
      max_safe_c: number;
      humidity_pct: number;
      door_status: 'Closed' | 'Open';
      status: 'Normal' | 'Warning' | 'Critical';
      last_updated: string;
    }>
  >('/api/refrigerators');

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    location: r.location,
    currentTempC: r.current_temp_c,
    targetTempC: r.target_temp_c,
    minSafeC: r.min_safe_c,
    maxSafeC: r.max_safe_c,
    humidityPct: r.humidity_pct,
    doorStatus: r.door_status,
    status: r.status,
    lastUpdated: r.last_updated || 'Synced',
    recentTempsC: [r.current_temp_c],
  }));
}

export async function syncTemperatureLog(log: TemperatureLog): Promise<void> {
  await requestJson('/api/logs', {
    method: 'POST',
    body: JSON.stringify({
      unit_id: log.unitId,
      unit_name: log.unitName,
      temperature_c: log.temperatureC,
      recorded_date: log.recordedDate,
      recorded_time: log.recordedTime,
      notes: log.notes,
      status: log.status,
    }),
  });
}
