export type ActivityCategory =
  | 'auth'
  | 'refrigerator'
  | 'temperature'
  | 'alert'
  | 'safety'
  | 'system';

export interface ActivityRecord {
  id: string;
  category: ActivityCategory;
  action: string;
  details: string;
  actor: string;
  timestamp: string;
  createdAt: number;
}

type Listener = (records: ActivityRecord[]) => void;

const listeners = new Set<Listener>();

function formatTimestamp(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}`;
}

let records: ActivityRecord[] = [
  {
    id: 'act-seed-1',
    category: 'system',
    action: 'System Initialized',
    details: 'Cold-chain monitoring rules and default sensor thresholds loaded.',
    actor: 'System',
    timestamp: formatTimestamp(new Date(Date.now() - 3600 * 1000)),
    createdAt: Date.now() - 3600 * 1000,
  },
  {
    id: 'act-seed-2',
    category: 'alert',
    action: 'Critical Alert Raised',
    details: 'Vaccine Chiller V2 exceeded 6.0°C safe limit (7.2°C, door open).',
    actor: 'System',
    timestamp: formatTimestamp(new Date(Date.now() - 120 * 1000)),
    createdAt: Date.now() - 120 * 1000,
  },
];

export function recordActivity(input: {
  category: ActivityCategory;
  action: string;
  details: string;
  actor?: string;
}): ActivityRecord {
  const now = new Date();
  const entry: ActivityRecord = {
    id: `act-${now.getTime()}-${Math.floor(Math.random() * 999)}`,
    category: input.category,
    action: input.action,
    details: input.details,
    actor: input.actor ?? 'User',
    timestamp: formatTimestamp(now),
    createdAt: now.getTime(),
  };

  records = [entry, ...records].slice(0, 100);
  listeners.forEach((cb) => cb(records));
  return entry;
}

export function getActivities(): ActivityRecord[] {
  return records;
}

export function subscribeActivities(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
