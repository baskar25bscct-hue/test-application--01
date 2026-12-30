import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RefrigeratorCard } from '../components/RefrigeratorCard';
import {
  INITIAL_ALERTS,
  INITIAL_REFRIGERATORS,
  RefrigeratorUnit,
  TempAlert,
  UnitStatus,
} from '../data/mockRefrigerators';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface RefrigeratorDashboardScreenProps {
  userName?: string;
}

type StatusFilter = 'All' | UnitStatus;

export function RefrigeratorDashboardScreen({
  userName,
}: RefrigeratorDashboardScreenProps): React.JSX.Element {
  const [units] = useState<RefrigeratorUnit[]>(INITIAL_REFRIGERATORS);
  const [alerts, setAlerts] = useState<TempAlert[]>(INITIAL_ALERTS);
  const [filter, setFilter] = useState<StatusFilter>('All');
  const [selectedUnit, setSelectedUnit] = useState<RefrigeratorUnit | null>(null);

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

  const filteredUnits = useMemo(
    () => (filter === 'All' ? units : units.filter((u) => u.status === filter)),
    [filter, units]
  );

  const acknowledgeAlert = (id: string): void => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  return (
    <View style={styles.root}>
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
            <Text style={styles.sectionCount}>{filteredUnits.length} shown</Text>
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
          </ScrollView>

          <View style={styles.unitsList}>
            {filteredUnits.map((unit) => (
              <RefrigeratorCard
                key={unit.id}
                unit={unit}
                onPress={setSelectedUnit}
              />
            ))}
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
});
