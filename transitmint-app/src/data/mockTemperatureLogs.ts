import { UnitStatus } from './mockRefrigerators';

export interface TemperatureLog {
  id: string;
  unitId: string;
  unitName: string;
  temperatureC: number;
  recordedDate: string; // YYYY-MM-DD
  recordedTime: string; // HH:MM
  notes: string;
  status: UnitStatus;
  createdAt: number;
}

export const INITIAL_TEMP_LOGS: TemperatureLog[] = [
  {
    id: 'log-1',
    unitId: 'ref-2',
    unitName: 'Vaccine Chiller V2',
    temperatureC: 7.2,
    recordedDate: '2026-12-30',
    recordedTime: '11:10',
    notes: 'Door found ajar during morning check. Alerted facility team.',
    status: 'Critical',
    createdAt: 1798609200000,
  },
  {
    id: 'log-2',
    unitId: 'ref-3',
    unitName: 'Dairy Display Unit D4',
    temperatureC: 5.6,
    recordedDate: '2026-12-30',
    recordedTime: '10:45',
    notes: 'Slightly warm after restocking dairy crates.',
    status: 'Warning',
    createdAt: 1798607700000,
  },
  {
    id: 'log-3',
    unitId: 'ref-1',
    unitName: 'Main Cold Room A1',
    temperatureC: 3.4,
    recordedDate: '2026-12-30',
    recordedTime: '09:30',
    notes: 'Routine morning inspection. Door seal intact.',
    status: 'Normal',
    createdAt: 1798603200000,
  },
  {
    id: 'log-4',
    unitId: 'ref-4',
    unitName: 'Deep Freezer F1',
    temperatureC: -18.6,
    recordedDate: '2026-12-30',
    recordedTime: '08:00',
    notes: 'Steady post-defrost reading.',
    status: 'Normal',
    createdAt: 1798597800000,
  },
  {
    id: 'log-5',
    unitId: 'ref-1',
    unitName: 'Main Cold Room A1',
    temperatureC: 3.1,
    recordedDate: '2026-12-29',
    recordedTime: '18:30',
    notes: 'Evening closing check completed.',
    status: 'Normal',
    createdAt: 1798549200000,
  },
  {
    id: 'log-6',
    unitId: 'ref-2',
    unitName: 'Vaccine Chiller V2',
    temperatureC: 4.5,
    recordedDate: '2026-12-28',
    recordedTime: '14:15',
    notes: 'Normal range verified by lab supervisor.',
    status: 'Normal',
    createdAt: 1798447500000,
  },
  {
    id: 'log-7',
    unitId: 'ref-3',
    unitName: 'Dairy Display Unit D4',
    temperatureC: 6.4,
    recordedDate: '2026-12-25',
    recordedTime: '16:00',
    notes: 'Compressor reset performed after warm reading.',
    status: 'Critical',
    createdAt: 1798194600000,
  },
  {
    id: 'log-8',
    unitId: 'ref-4',
    unitName: 'Deep Freezer F1',
    temperatureC: -16.8,
    recordedDate: '2026-12-20',
    recordedTime: '11:00',
    notes: 'Brief warm drift during door gasket replacement.',
    status: 'Warning',
    createdAt: 1797744600000,
  },
];

export function formatCurrentDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCurrentTime(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}
