export type UserRole = 'admin' | 'user';

export type Permission =
  | 'manage_refrigerators'
  | 'delete_refrigerators'
  | 'edit_safety_rules'
  | 'log_temperature'
  | 'acknowledge_alerts'
  | 'export_reports'
  | 'view_audit_log'
  | 'simulate_sensors';

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: [
    'manage_refrigerators',
    'delete_refrigerators',
    'edit_safety_rules',
    'log_temperature',
    'acknowledge_alerts',
    'export_reports',
    'view_audit_log',
    'simulate_sensors',
  ],
  user: [
    'log_temperature',
    'acknowledge_alerts',
    'export_reports',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function getRoleLabel(role: UserRole): string {
  return role === 'admin' ? 'Administrator' : 'Regular User';
}

export function getPermissionSummary(role: UserRole): string {
  if (role === 'admin') {
    return 'Full access: manage refrigerators, edit safety rules, simulate sensors, view audit log, and export reports.';
  }
  return 'Standard access: view dashboard, log temperatures, acknowledge alerts, and export reports. Editing units and rules requires Admin.';
}
