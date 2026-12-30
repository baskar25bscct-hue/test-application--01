export type TransitMode = 'Metro' | 'Bus' | 'Rail';

export interface ActivePass {
  id: string;
  name: string;
  holderName: string;
  zones: string;
  modes: TransitMode[];
  validUntil: string;
  daysRemaining: number;
  totalDays: number;
  status: 'Active' | 'Expiring Soon';
  qrToken: string;
}

export interface NearbyStop {
  id: string;
  name: string;
  code: string;
  distance: string;
  line: string;
  lineColor: string;
  mode: TransitMode;
  nextArrivalsMin: number[];
  status: 'On Time' | 'Delayed';
}

export interface RecentTrip {
  id: string;
  mode: TransitMode;
  routeLabel: string;
  from: string;
  to: string;
  timeLabel: string;
  fare: number;
  co2SavedKg: number;
}

export interface ServiceAlert {
  id: string;
  line: string;
  message: string;
  severity: 'info' | 'warning';
}

export const userSummary = {
  firstName: 'Aarav',
  fullName: 'Aarav Nair',
  tier: 'Eco Commuter',
  walletBalance: 485.5,
  co2SavedThisMonthKg: 18.4,
  tripsThisWeek: 11,
  rewardPoints: 1240,
};

export const activePass: ActivePass = {
  id: 'TM-PASS-8842',
  name: 'Monthly Multi-Modal Pass',
  holderName: 'Aarav Nair',
  zones: 'Zones 1 – 3',
  modes: ['Metro', 'Bus', 'Rail'],
  validUntil: '19 Jan 2027',
  daysRemaining: 20,
  totalDays: 30,
  status: 'Active',
  qrToken: 'TM:8842:Z1-3:2027-01-19:SIG9F2A',
};

export const serviceAlert: ServiceAlert = {
  id: 'alert-1',
  line: 'Blue Line Metro',
  message: 'Minor 4-min delay near Central Station due to signal maintenance.',
  severity: 'warning',
};

export const nearbyStops: NearbyStop[] = [
  {
    id: 'stop-1',
    name: 'Civic Center Metro',
    code: 'CCM-02',
    distance: '180 m',
    line: 'Green Line',
    lineColor: '#059669',
    mode: 'Metro',
    nextArrivalsMin: [2, 8, 15],
    status: 'On Time',
  },
  {
    id: 'stop-2',
    name: 'Tech Park Bus Bay',
    code: 'TPB-14',
    distance: '320 m',
    line: 'Route 42E',
    lineColor: '#2563EB',
    mode: 'Bus',
    nextArrivalsMin: [4, 14, 24],
    status: 'On Time',
  },
  {
    id: 'stop-3',
    name: 'Central Junction',
    code: 'CJC-01',
    distance: '650 m',
    line: 'Blue Line',
    lineColor: '#0284C7',
    mode: 'Rail',
    nextArrivalsMin: [7, 19],
    status: 'Delayed',
  },
];

export const recentTrips: RecentTrip[] = [
  {
    id: 'trip-1',
    mode: 'Metro',
    routeLabel: 'Green Line',
    from: 'Civic Center',
    to: 'Tech Park',
    timeLabel: 'Today, 08:42 AM',
    fare: 0,
    co2SavedKg: 1.8,
  },
  {
    id: 'trip-2',
    mode: 'Bus',
    routeLabel: 'Route 42E',
    from: 'Tech Park',
    to: 'Library Square',
    timeLabel: 'Yesterday, 06:15 PM',
    fare: 0,
    co2SavedKg: 1.1,
  },
  {
    id: 'trip-3',
    mode: 'Rail',
    routeLabel: 'Blue Line',
    from: 'Central Junction',
    to: 'Airport Terminal',
    timeLabel: '28 Dec, 02:10 PM',
    fare: 45,
    co2SavedKg: 3.6,
  },
];
