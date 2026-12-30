import { AlertSeverity, TempAlert } from '../data/mockRefrigerators';

export interface NotificationPreferences {
  enabled: boolean;
  criticalAlerts: boolean;
  warningAlerts: boolean;
  doorOpenAlerts: boolean;
  soundEnabled: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  severity: AlertSeverity;
  timestamp: string;
  read: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  enabled: true,
  criticalAlerts: true,
  warningAlerts: true,
  doorOpenAlerts: true,
  soundEnabled: true,
};

export function shouldDispatchNotification(
  severity: AlertSeverity,
  prefs: NotificationPreferences
): boolean {
  if (!prefs.enabled) return false;
  if (severity === 'Critical') return prefs.criticalAlerts;
  if (severity === 'Warning') return prefs.warningAlerts;
  return true;
}

// Local heads-up notification dispatcher.
// Plug in `expo-notifications` (`scheduleNotificationAsync`) here for background Android push delivery.
export function buildNotificationFromAlert(
  alert: TempAlert,
  prefs: NotificationPreferences = DEFAULT_NOTIFICATION_PREFS
): AppNotification | null {
  if (!shouldDispatchNotification(alert.severity, prefs)) {
    return null;
  }

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    title:
      alert.severity === 'Critical'
        ? `Critical Alert: ${alert.unitName}`
        : alert.severity === 'Warning'
        ? `Warning: ${alert.unitName}`
        : `Update: ${alert.unitName}`,
    body: alert.message,
    severity: alert.severity,
    timestamp: timeStr,
    read: false,
  };
}
