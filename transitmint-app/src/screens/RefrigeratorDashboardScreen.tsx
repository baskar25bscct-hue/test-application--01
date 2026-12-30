import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NotificationBanner } from '../components/NotificationBanner';
import { RefrigeratorCard } from '../components/RefrigeratorCard';
import { RefrigeratorFormModal } from '../components/RefrigeratorFormModal';
import {
  AppNotification,
  buildNotificationFromAlert,
} from '../services/notificationService';
import { recordActivity } from '../services/activityLogger';
import {
  generateSimulatedReading,
  SimulationScenario,
} from '../services/sensorSimulator';
import {
  INITIAL_ALERTS,
  INITIAL_REFRIGERATORS,
  RefrigeratorUnit,
  TempAlert,
  UnitStatus,
} from '../data/mockRefrigerators';
import { TemperatureLog } from '../data/mockTemperatureLogs';
import { getRoleLabel, hasPermission, UserRole } from '../utils/permissions';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface RefrigeratorDashboardScreenProps {
  userName?: string;
  role?: UserRole;
  units?: RefrigeratorUnit[];
  alerts?: TempAlert[];
  onUnitsChange?: React.Dispatch<React.SetStateAction<RefrigeratorUnit[]>>;
  onAlertsChange?: React.Dispatch<React.SetStateAction<TempAlert[]>>;
  onLogCreated?: (log: TemperatureLog) => void;
}

type StatusFilter = 'All' | UnitStatus;
type DoorFilter = 'All' | 'Open' | 'Closed';

export function RefrigeratorDashboardScreen({
  userName,
  role = 'user',
  units: controlledUnits,
  alerts: controlledAlerts,
  onUnitsChange,
  onAlertsChange,
  onLogCreated,
}: RefrigeratorDashboardScreenProps): React.JSX.Element {
  const canManageUnits = hasPermission(role, 'manage_refrigerators');
  const canDeleteUnits = hasPermission(role, 'delete_refrigerators');
  const canSimulate = hasPermission(role, 'simulate_sensors');
  const [localUnits, setLocalUnits] = useState<RefrigeratorUnit[]>(INITIAL_REFRIGERATORS);
  const [localAlerts, setLocalAlerts] = useState<TempAlert[]>(INITIAL_ALERTS);
  const units = controlledUnits ?? localUnits;
  const setUnits = onUnitsChange ?? setLocalUnits;
  const alerts = controlledAlerts ?? localAlerts;
  const setAlerts = onAlertsChange ?? setLocalAlerts;
  const [filter, setFilter] = useState<StatusFilter>('All');
  const [doorFilter, setDoorFilter] = useState<DoorFilter>('All');
  const [unitSearch, setUnitSearch] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<RefrigeratorUnit | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editingUnit, setEditingUnit] = useState<RefrigeratorUnit | null>(null);
  const [simScenario, setSimScenario] = useState<SimulationScenario>('random');
  const [lastSimMessage, setLastSimMessage] = useState<string | null>(null);
  const [activeNotification, setActiveNotification] = useState<AppNotification | null>(null);

  const handleSimulateSensor = (): void => {
    if (units.length === 0) return;
    const targetUnit = units[Math.floor(Math.random() * units.length)];
    const result = generateSimulatedReading(targetUnit, simScenario);

    setUnits((prev) =>
      prev.map((u) => (u.id === result.updatedUnit.id ? result.updatedUnit : u))
    );

    if (result.alert) {
      setAlerts((prev) => [result.alert!, ...prev].slice(0, 6));
      const notif = buildNotificationFromAlert(result.alert);
      if (notif) setActiveNotification(notif);
    }

    onLogCreated?.(result.logEntry);

    setLastSimMessage(
      `${result.updatedUnit.name}: ${result.updatedUnit.currentTempC.toFixed(1)}°C (${result.updatedUnit.status})`
    );
  };

  const handleTestNotification = (): void => {
    const sampleAlert = alerts.find((a) => !a.acknowledged) ?? alerts[0];
    if (!sampleAlert) return;
    const notif = buildNotificationFromAlert(sampleAlert);
    if (notif) setActiveNotification(notif);
  };

  const handleSaveUnit = (saved: RefrigeratorUnit): void => {
    const exists = units.some((u) => u.id === saved.id);
    setUnits((prev) =>
      exists ? prev.map((u) => (u.id === saved.id ? saved : u)) : [saved, ...prev]
    );
    if (selectedUnit?.id === saved.id) {
      setSelectedUnit(saved);
    }
    recordActivity({
      category: 'refrigerator',
      action: exists ? 'Refrigerator Updated' : 'Refrigerator Added',
      details: `${saved.name} (${saved.location}) • ${saved.currentTempC.toFixed(1)}°C [${saved.status}].`,
      actor: userName ?? 'User',
    });
  };

  const handleDeleteUnit = (unit: RefrigeratorUnit): void => {
    Alert.alert(
      'Delete Refrigerator',
      `Remove "${unit.name}" and its alerts from the dashboard?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setUnits((prev) => prev.filter((u) => u.id !== unit.id));
            setAlerts((prev) => prev.filter((a) => a.unitId !== unit.id));
            setSelectedUnit(null);
            recordActivity({
              category: 'refrigerator',
              action: 'Refrigerator Deleted',
              details: `Removed ${unit.name} (${unit.location}).`,
              actor: userName ?? 'User',
            });
          },
        },
      ]
    );
  };

  const openAddModal = (): void => {
    setEditingUnit(null);
    setFormVisible(true);
  };

  const openEditModal = (unit: RefrigeratorUnit): void => {
    setSelectedUnit(null);
    setEditingUnit(unit);
    setFormVisible(true);
  };

  const activeAlertCount = useMemo(
    () => alerts.filter((a) => !a.acknowledged).length,
    [alerts]
  );

  const normalCount = useMemo(
    () => units.filter((u) => u.status === 'Normal').length,
    [units]
  );

  const avgTemp = useMemo(() => {
    const sum = units.reduce((acc, u) => acc + u.currentTempC, 0);
    return sum / Math.max(1, units.length);
  }, [units]);

  const filteredUnits = useMemo(() => {
    const query = unitSearch.trim().toLowerCase();
    return units.filter((u) => {
      if (filter !== 'All' && u.status !== filter) return false;
      if (doorFilter !== 'All' && u.doorStatus !== doorFilter) return false;
      if (query) {
        const matchName = u.name.toLowerCase().includes(query);
        const matchLocation = u.location.toLowerCase().includes(query);
        const matchId = u.id.toLowerCase().includes(query);
        if (!matchName && !matchLocation && !matchId) return false;
      }
      return true;
    });
  }, [doorFilter, filter, unitSearch, units]);

  const hasUnitFilters =
    filter !== 'All' || doorFilter !== 'All' || unitSearch.trim() !== '';

  const resetUnitFilters = (): void => {
    setFilter('All');
    setDoorFilter('All');
    setUnitSearch('');
  };

  const acknowledgeAlert = (id: string): void => {
    const target = alerts.find((a) => a.id === id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
    if (target) {
      recordActivity({
        category: 'alert',
        action: 'Alert Acknowledged',
        details: `${target.severity} alert on ${target.unitName} acknowledged.`,
        actor: userName ?? 'User',
      });
    }
  };

  return (
    <View style={styles.root}>
      <NotificationBanner
        notification={activeNotification}
        onDismiss={() => setActiveNotification(null)}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {userName ? `Hi ${userName},` : 'Monitoring Console'}
            </Text>
            <Text style={styles.title}>Cold-Chain Dashboard</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>

        {/* Summary KPIs */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Refrigerators</Text>
            <Text style={styles.kpiValue}>{units.length}</Text>
            <Text style={styles.kpiSub}>{normalCount} normal</Text>
          </View>
          <View style={[styles.kpiCard, activeAlertCount > 0 && styles.kpiAlert]}>
            <Text style={[styles.kpiLabel, activeAlertCount > 0 && styles.kpiAlertLabel]}>
              Active Alerts
            </Text>
            <Text style={[styles.kpiValue, activeAlertCount > 0 && styles.kpiAlertValue]}>
              {activeAlertCount}
            </Text>
            <Text style={styles.kpiSub}>
              {activeAlertCount > 0 ? 'Action needed' : 'All clear'}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Avg Temp</Text>
            <Text style={styles.kpiValue}>{avgTemp.toFixed(1)}°C</Text>
            <Text style={styles.kpiSub}>Across all units</Text>
          </View>
        </View>

        {/* Simulated Sensor Tester (Admin Only) */}
        {canSimulate ? (
        <View style={styles.simCard}>
          <View style={styles.simHeader}>
            <View>
              <Text style={styles.simEyebrow}>TESTING TOOLS</Text>
              <Text style={styles.simTitle}>Sensor Reading Simulator</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              style={styles.simBtn}
              onPress={handleSimulateSensor}
            >
              <Text style={styles.simBtnText}>Simulate</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.simChips}>
            {(['random', 'normal', 'warning', 'critical'] as SimulationScenario[]).map((sc) => {
              const active = simScenario === sc;
              return (
                <TouchableOpacity
                  key={sc}
                  activeOpacity={0.8}
                  style={[styles.simChip, active && styles.simChipActive]}
                  onPress={() => setSimScenario(sc)}
                >
                  <Text style={[styles.simChipText, active && styles.simChipTextActive]}>
                    {sc.charAt(0).toUpperCase() + sc.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {lastSimMessage ? (
            <Text style={styles.simFeedback}>Last simulated: {lastSimMessage}</Text>
          ) : null}

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.8}
            style={styles.testNotifBtn}
            onPress={handleTestNotification}
          >
            <Text style={styles.testNotifText}>🔔 Preview Push Notification</Text>
          </TouchableOpacity>
        </View>
        ) : (
          <View style={styles.roleNotice}>
            <Text style={styles.roleNoticeText}>
              Signed in as {getRoleLabel(role)} • Read-only unit controls.
            </Text>
          </View>
        )}

        {/* Alerts Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Temperature Alerts</Text>
            <Text style={styles.sectionCount}>
              {activeAlertCount} unread
            </Text>
          </View>

          <View style={styles.alertsList}>
            {alerts.map((alert) => {
              const isCritical = alert.severity === 'Critical';
              const isWarning = alert.severity === 'Warning';
              return (
                <View
                  key={alert.id}
                  style={[
                    styles.alertCard,
                    isCritical && !alert.acknowledged && styles.alertCritical,
                    isWarning && !alert.acknowledged && styles.alertWarning,
                    alert.acknowledged && styles.alertAcknowledged,
                  ]}
                >
                  <View style={styles.alertTop}>
                    <Text
                      style={[
                        styles.alertBadge,
                        isCritical
                          ? styles.badgeCritical
                          : isWarning
                          ? styles.badgeWarning
                          : styles.badgeInfo,
                      ]}
                    >
                      {alert.severity.toUpperCase()}
                    </Text>
                    <Text style={styles.alertTime}>{alert.timeAgo}</Text>
                  </View>
                  <Text style={styles.alertUnit}>{alert.unitName}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>

                  {!alert.acknowledged ? (
                    <TouchableOpacity
                      accessibilityRole="button"
                      activeOpacity={0.8}
                      style={styles.ackButton}
                      onPress={() => acknowledgeAlert(alert.id)}
                    >
                      <Text style={styles.ackText}>Acknowledge</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.ackedLabel}>✓ Acknowledged</Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Filter Chips */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Refrigerator Units</Text>
            {canManageUnits ? (
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.85}
                style={styles.addBtn}
                onPress={openAddModal}
              >
                <Text style={styles.addBtnText}>+ Add Unit</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.sectionCount}>View only</Text>
            )}
          </View>

          <View style={styles.searchBarRow}>
            <TextInput
              value={unitSearch}
              onChangeText={setUnitSearch}
              placeholder="Search refrigerators by name or location..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
            {hasUnitFilters ? (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.clearFilterBtn}
                onPress={resetUnitFilters}
              >
                <Text style={styles.clearFilterText}>Clear</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {(['All', 'Normal', 'Warning', 'Critical'] as StatusFilter[]).map((item) => {
              const active = filter === item;
              return (
                <TouchableOpacity
                  key={item}
                  accessibilityRole="button"
                  activeOpacity={0.8}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setFilter(item)}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
            {(['Open', 'Closed'] as DoorFilter[]).map((door) => {
              const active = doorFilter === door;
              return (
                <TouchableOpacity
                  key={`door-${door}`}
                  accessibilityRole="button"
                  activeOpacity={0.8}
                  style={[styles.filterChip, active && styles.doorFilterActive]}
                  onPress={() => setDoorFilter(active ? 'All' : door)}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    Door: {door}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.unitsList}>
            {filteredUnits.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No refrigerators match "{filter}"</Text>
                <Text style={styles.emptySub}>Try switching the filter or add a new unit.</Text>
              </View>
            ) : (
              filteredUnits.map((unit) => (
                <RefrigeratorCard
                  key={unit.id}
                  unit={unit}
                  onPress={setSelectedUnit}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Unit Details Modal */}
      <Modal
        visible={selectedUnit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedUnit(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSelectedUnit(null)}>
          {selectedUnit ? (
            <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.modalEyebrow}>{selectedUnit.location}</Text>
              <Text style={styles.modalTitle}>{selectedUnit.name}</Text>
              <Text style={styles.modalTemp}>{selectedUnit.currentTempC.toFixed(1)}°C</Text>
              <Text style={styles.modalSub}>
                Safe range: {selectedUnit.minSafeC}°C – {selectedUnit.maxSafeC}°C • Humidity{' '}
                {selectedUnit.humidityPct}%
              </Text>

              <Text style={styles.readingsLabel}>RECENT READINGS</Text>
              <View style={styles.readingsRow}>
                {selectedUnit.recentTempsC.map((t, idx) => (
                  <View key={idx} style={styles.readingPill}>
                    <Text style={styles.readingText}>{t.toFixed(1)}°</Text>
                  </View>
                ))}
              </View>

              {(canManageUnits || canDeleteUnits) ? (
                <View style={styles.modalActions}>
                  {canManageUnits ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.editBtn}
                      onPress={() => openEditModal(selectedUnit)}
                    >
                      <Text style={styles.editBtnText}>Edit</Text>
                    </TouchableOpacity>
                  ) : null}
                  {canDeleteUnits ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.deleteBtn}
                      onPress={() => handleDeleteUnit(selectedUnit)}
                    >
                      <Text style={styles.deleteBtnText}>Delete</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.closeBtn}
                onPress={() => setSelectedUnit(null)}
              >
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      <RefrigeratorFormModal
        visible={formVisible}
        initialUnit={editingUnit}
        onClose={() => setFormVisible(false)}
        onSave={handleSaveUnit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: radii.pill,
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  liveText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  kpiAlert: {
    backgroundColor: colors.dangerTint,
    borderColor: '#FCA5A5',
  },
  kpiLabel: {
    ...typography.micro,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  kpiAlertLabel: {
    color: colors.danger,
  },
  kpiValue: {
    ...typography.title,
    color: colors.textPrimary,
  },
  kpiAlertValue: {
    color: colors.danger,
  },
  kpiSub: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm + 2,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  alertsList: {
    gap: spacing.sm + 2,
  },
  alertCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  alertCritical: {
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
    backgroundColor: '#FFF5F5',
  },
  alertWarning: {
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
    backgroundColor: '#FFFBEB',
  },
  alertAcknowledged: {
    opacity: 0.72,
  },
  alertTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  alertBadge: {
    ...typography.micro,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  badgeCritical: {
    backgroundColor: colors.dangerTint,
    color: colors.danger,
  },
  badgeWarning: {
    backgroundColor: colors.accentAmberTint,
    color: colors.warning,
  },
  badgeInfo: {
    backgroundColor: colors.accentBlueTint,
    color: colors.accentBlue,
  },
  alertTime: {
    ...typography.caption,
    color: colors.textMuted,
  },
  alertUnit: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  alertMessage: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  ackButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm + 2,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  ackText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  ackedLabel: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  filterRow: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radii.pill,
  },
  filterChipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  doorFilterActive: {
    backgroundColor: colors.accentBlue,
    borderColor: colors.accentBlue,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm + 2,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    ...typography.body,
    color: colors.textPrimary,
  },
  clearFilterBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    borderRadius: radii.lg,
  },
  clearFilterText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  filterText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  unitsList: {
    gap: spacing.md,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    ...shadow.hero,
  },
  modalEyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 4,
  },
  modalTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  modalTemp: {
    ...typography.display,
    fontSize: 38,
    color: colors.primaryDark,
    marginVertical: spacing.sm,
  },
  modalSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  readingsLabel: {
    ...typography.micro,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  readingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  readingPill: {
    backgroundColor: colors.mintSoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  readingText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  closeBtn: {
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  closeBtnText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
  addBtn: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  addBtnText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  emptySub: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm + 2,
  },
  editBtn: {
    flex: 1,
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  editBtnText: {
    ...typography.subhead,
    color: colors.primaryDark,
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: colors.dangerTint,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  deleteBtnText: {
    ...typography.subhead,
    color: colors.danger,
  },
  simCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  simHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm + 2,
  },
  simEyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  simTitle: {
    ...typography.subhead,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  simBtn: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  simBtnText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  simChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  simChip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  simChipActive: {
    backgroundColor: colors.mintSoft,
    borderColor: '#6EE7B7',
  },
  simChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  simChipTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  simFeedback: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.sm,
    fontWeight: '600',
  },
  testNotifBtn: {
    marginTop: spacing.sm + 2,
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  testNotifText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  roleNotice: {
    backgroundColor: colors.accentBlueTint,
    borderRadius: radii.lg,
    padding: spacing.sm + 4,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  roleNoticeText: {
    ...typography.caption,
    color: colors.accentBlue,
    fontWeight: '700',
  },
});
