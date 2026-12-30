import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { TemperatureLogModal } from '../components/TemperatureLogModal';
import { UnsafeTempWarningBanner } from '../components/UnsafeTempWarningBanner';
import {
  INITIAL_REFRIGERATORS,
  RefrigeratorUnit,
  UnitStatus,
} from '../data/mockRefrigerators';
import { INITIAL_TEMP_LOGS, TemperatureLog } from '../data/mockTemperatureLogs';
import { recordActivity } from '../services/activityLogger';
import { DEFAULT_SAFETY_RULES, FoodSafetyRule } from '../utils/safetyRules';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface TemperatureLogScreenProps {
  units?: RefrigeratorUnit[];
  logs?: TemperatureLog[];
  rules?: FoodSafetyRule[];
  onAddLog?: (log: TemperatureLog) => void;
}

function getStatusColors(status: UnitStatus): { bg: string; fg: string } {
  switch (status) {
    case 'Normal':
      return { bg: colors.mintSoft, fg: colors.success };
    case 'Warning':
      return { bg: colors.accentAmberTint, fg: colors.warning };
    case 'Critical':
      return { bg: colors.dangerTint, fg: colors.danger };
  }
}

export function TemperatureLogScreen({
  units = INITIAL_REFRIGERATORS,
  logs: controlledLogs,
  rules = DEFAULT_SAFETY_RULES,
  onAddLog,
}: TemperatureLogScreenProps): React.JSX.Element {
  const [localLogs, setLocalLogs] = useState<TemperatureLog[]>(INITIAL_TEMP_LOGS);
  const logs = controlledLogs ?? localLogs;
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | UnitStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = logs.filter((l) => {
      if (unitFilter !== 'all' && l.unitId !== unitFilter) return false;
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (query) {
        const hit =
          l.unitName.toLowerCase().includes(query) ||
          l.notes.toLowerCase().includes(query) ||
          l.recordedDate.includes(query) ||
          l.recordedTime.includes(query);
        if (!hit) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [logs, searchQuery, statusFilter, unitFilter]);

  const hasFilters =
    unitFilter !== 'all' || statusFilter !== 'All' || searchQuery.trim() !== '';

  const unsafeCount = useMemo(
    () => logs.filter((l) => l.status === 'Critical' || l.status === 'Warning').length,
    [logs]
  );
  const criticalCount = useMemo(
    () => logs.filter((l) => l.status === 'Critical').length,
    [logs]
  );

  const handleSaveLog = (newLog: TemperatureLog): void => {
    if (onAddLog) {
      onAddLog(newLog);
    } else {
      setLocalLogs((prev) => [newLog, ...prev]);
    }
    recordActivity({
      category: 'temperature',
      action: newLog.status === 'Normal' ? 'Temperature Logged' : `Risk Flagged (${newLog.status})`,
      details: `${newLog.unitName}: ${newLog.temperatureC.toFixed(1)}°C (${newLog.status}) at ${newLog.recordedDate} ${newLog.recordedTime}.`,
    });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.subtitle}>COLD-CHAIN RECORDS</Text>
            <Text style={styles.title}>Temperature Logs</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addBtnText}>+ Log Temp</Text>
          </TouchableOpacity>
        </View>

        {unsafeCount > 0 ? (
          <UnsafeTempWarningBanner
            status={criticalCount > 0 ? 'Critical' : 'Warning'}
            title={
              criticalCount > 0
                ? `${criticalCount} Critical & ${unsafeCount - criticalCount} Warning reading(s)`
                : `${unsafeCount} Warning temperature reading(s)`
            }
            reason="Review flagged entries below to verify corrective actions were taken."
          />
        ) : null}

        <View style={styles.searchRow}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search readings, units, or notes..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {hasFilters ? (
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.clearBtn}
              onPress={() => {
                setUnitFilter('all');
                setStatusFilter('All');
                setSearchQuery('');
              }}
            >
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(['All', 'Normal', 'Warning', 'Critical'] as ('All' | UnitStatus)[]).map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                activeOpacity={0.8}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.filterChip, unitFilter === 'all' && styles.filterChipActive]}
            onPress={() => setUnitFilter('all')}
          >
            <Text style={[styles.filterText, unitFilter === 'all' && styles.filterTextActive]}>
              All Units ({logs.length})
            </Text>
          </TouchableOpacity>
          {units.map((unit) => {
            const active = unitFilter === unit.id;
            return (
              <TouchableOpacity
                key={unit.id}
                activeOpacity={0.8}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setUnitFilter(unit.id)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {unit.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {filteredLogs.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No logs recorded yet</Text>
              <Text style={styles.emptySub}>Tap "+ Log Temp" to record a reading.</Text>
            </View>
          ) : (
            filteredLogs.map((log) => {
              const badge = getStatusColors(log.status);
              return (
                <View key={log.id} style={styles.logCard}>
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleWrap}>
                      <Text style={styles.unitName}>{log.unitName}</Text>
                      <Text style={styles.dateTime}>
                        {log.recordedDate}  •  {log.recordedTime}
                      </Text>
                    </View>
                    <View style={[styles.tempBadge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.tempText, { color: badge.fg }]}>
                        {log.temperatureC.toFixed(1)}°C
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.notes}>{log.notes}</Text>

                  <View style={styles.cardFooter}>
                    <Text style={[styles.statusLabel, { color: badge.fg }]}>
                      {log.status}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TemperatureLogModal
        visible={modalVisible}
        units={units}
        rules={rules}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveLog}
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
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  addBtn: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  addBtnText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  filterRow: {
    gap: spacing.sm,
    marginBottom: spacing.sm + 2,
  },
  searchRow: {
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
  clearBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    borderRadius: radii.lg,
  },
  clearText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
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
  list: {
    gap: spacing.sm + 4,
  },
  logCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  cardTitleWrap: {
    flex: 1,
  },
  unitName: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  dateTime: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tempBadge: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  tempText: {
    ...typography.heading,
    fontWeight: '800',
  },
  notes: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  statusLabel: {
    ...typography.micro,
    fontWeight: '800',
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
});
