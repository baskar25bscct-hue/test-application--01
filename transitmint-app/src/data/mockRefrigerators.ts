export type UnitStatus = 'Normal' | 'Warning' | 'Critical';
export type AlertSeverity = 'Critical' | 'Warning' | 'Info';

export interface RefrigeratorUnit {
  id: string;
  name: string;
  location: string;
  currentTempC: number;
  targetTempC: number;
  minSafeC: number;
  maxSafeC: number;
  humidityPct: number;
  doorStatus: 'Closed' | 'Open';
  status: UnitStatus;
  lastUpdated: string;
  recentTempsC: number[];
}

export interface TempAlert {
  id: string;
  unitId: string;
  unitName: string;
  severity: AlertSeverity;
  message: string;
  timeAgo: string;
  acknowledged: boolean;
}

export const INITIAL_REFRIGERATORS: RefrigeratorUnit[] = [
  {
    id: 'ref-1',
    name: 'Main Cold Room A1',
    location: 'Warehouse • Floor 1',
    currentTempC: 3.4,
    targetTempC: 3.0,
    minSafeC: 1.0,
    maxSafeC: 5.0,
    humidityPct: 62,
    doorStatus: 'Closed',
    status: 'Normal',
    lastUpdated: 'Just now',
    recentTempsC: [3.1, 3.2, 3.3, 3.2, 3.4, 3.4],
  },
  {
    id: 'ref-2',
    name: 'Vaccine Chiller V2',
    location: 'Lab Wing • Bay 3',
    currentTempC: 7.2,
    targetTempC: 4.0,
    minSafeC: 2.0,
    maxSafeC: 6.0,
    humidityPct: 58,
    doorStatus: 'Open',
    status: 'Critical',
    lastUpdated: '1 min ago',
    recentTempsC: [4.2, 4.9, 5.8, 6.4, 6.9, 7.2],
  },
  {
    id: 'ref-3',
    name: 'Dairy Display Unit D4',
    location: 'Retail Floor • Aisle 2',
    currentTempC: 5.6,
    targetTempC: 3.5,
    minSafeC: 2.0,
    maxSafeC: 5.0,
    humidityPct: 67,
    doorStatus: 'Closed',
    status: 'Warning',
    lastUpdated: '2 min ago',
    recentTempsC: [4.1, 4.4, 4.8, 5.1, 5.4, 5.6],
  },
  {
    id: 'ref-4',
    name: 'Deep Freezer F1',
    location: 'Storage • Zone B',
    currentTempC: -18.6,
    targetTempC: -18.0,
    minSafeC: -22.0,
    maxSafeC: -15.0,
    humidityPct: 41,
    doorStatus: 'Closed',
    status: 'Normal',
    lastUpdated: 'Just now',
    recentTempsC: [-18.2, -18.4, -18.5, -18.7, -18.6, -18.6],
  },
];

export const INITIAL_ALERTS: TempAlert[] = [
  {
    id: 'al-1',
    unitId: 'ref-2',
    unitName: 'Vaccine Chiller V2',
    severity: 'Critical',
    message: 'Temperature exceeded 6.0°C safe limit (now 7.2°C) and door is open.',
    timeAgo: '1m ago',
    acknowledged: false,
  },
  {
    id: 'al-2',
    unitId: 'ref-3',
    unitName: 'Dairy Display Unit D4',
    severity: 'Warning',
    message: 'Temperature drifting above target range (5.6°C vs. max 5.0°C).',
    timeAgo: '4m ago',
    acknowledged: false,
  },
  {
    id: 'al-3',
    unitId: 'ref-4',
    unitName: 'Deep Freezer F1',
    severity: 'Info',
    message: 'Scheduled defrost cycle completed successfully.',
    timeAgo: '28m ago',
    acknowledged: true,
  },
];
