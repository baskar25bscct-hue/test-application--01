import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ExcelReportModal } from '../components/ExcelReportModal';
import { PdfReportModal } from '../components/PdfReportModal';
import { TemperatureTrendChart } from '../components/TemperatureTrendChart';
import {
  INITIAL_REFRIGERATORS,
  RefrigeratorUnit,
  UnitStatus,
} from '../data/mockRefrigerators';
import {
  formatCurrentDate,
  INITIAL_TEMP_LOGS,
  TemperatureLog,
} from '../data/mockTemperatureLogs';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';
import { computeTrendSummary } from '../utils/trendAnalysis';

type StatusFilter = 'All' | UnitStatus;
type DateFilter = 'all' | 'today' | '7days';

interface TemperatureHistoryScreenProps {
  units?: RefrigeratorUnit[];
  logs?: TemperatureLog[];
}

function getStatusBadge(status: UnitStatus): { bg: string; fg: string } {
  switch (status) {
    case 'Normal':
      return { bg: colors.mintSoft, fg: colors.success };
    case 'Warning':
      return { bg: colors.accentAmberTint, fg: colors.warning };
    case 'Critical':
      return { bg: colors.dangerTint, fg: colors.danger };
  }
}

export function TemperatureHistoryScreen({
  units = INITIAL_REFRIGERATORS,
  logs = INITIAL_TEMP_LOGS,
}: TemperatureHistoryScreenProps): React.JSX.Element {
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [excelModalVisible, setExcelModalVisible] = useState(false);

  const todayStr = useMemo(() => formatCurrentDate(), []);

  const filteredLogs = useMemo<TemperatureLog[]>(() => {
    const nowMs = new Date(`${todayStr}T23:59:59`).getTime();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const query = search.trim().toLowerCase();

    return logs.filter((log) => {
      if (unitFilter !== 'all' && log.unitId !== unitFilter) return false;
      if (statusFilter !== 'All' && log.status !== statusFilter) return false;

      if (dateFilter === 'today' && log.recordedDate !== todayStr) return false;
      if (dateFilter === '7days') {
        const logMs = new Date(`${log.recordedDate}T12:00:00`).getTime();
        if (nowMs - logMs > sevenDaysMs) return false;
      }

      if (query) {
        const matchesUnit = log.unitName.toLowerCase().includes(query);
        const matchesNotes = log.notes.toLowerCase().includes(query);
        const matchesDate = log.recordedDate.includes(query);
        if (!matchesUnit && !matchesNotes && !matchesDate) return false;
      }

      return true;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [dateFilter, logs, search, statusFilter, todayStr, unitFilter]);

  const stats = useMemo(() => {
    if (filteredLogs.length === 0) {
      return { count: 0, min: null as number | null, avg: null as number | null, max: null as number | null };
    }
    const temps = filteredLogs.map((l) => l.temperatureC);
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const avg = temps.reduce((sum, t) => sum + t, 0) / temps.length;
    return { count: filteredLogs.length, min, avg, max };
  }, [filteredLogs]);

  const trendSummary = useMemo(
    () => computeTrendSummary(filteredLogs),
    [filteredLogs]
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    unitFilter !== 'all' ||
    statusFilter !== 'All' ||
    dateFilter !== 'all';

  const resetFilters = (): void => {
    setSearch('');
    setUnitFilter('all');
    setStatusFilter('All');
    setDateFilter('all');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>AUDIT TRAIL</Text>
            <Text style={styles.title}>Temperature History</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.excelBtn}
              onPress={() => setExcelModalVisible(true)}
            >
              <Text style={styles.pdfText}>Excel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.pdfBtn}
              onPress={() => setReportModalVisible(true)}
            >
              <Text style={styles.pdfText}>PDF</Text>
            </TouchableOpacity>
            {hasActiveFilters ? (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.clearBtn}
                onPress={resetFilters}
              >
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by unit, note, or date (YYYY-MM-DD)..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />

        {/* Date Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(
            [
              { key: 'all', label: 'All Dates' },
              { key: 'today', label: 'Today' },
              { key: '7days', label: 'Last 7 Days' },
            ] as { key: DateFilter; label: string }[]
          ).map((item) => {
            const active = dateFilter === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.8}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setDateFilter(item.key)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Status Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(['All', 'Normal', 'Warning', 'Critical'] as StatusFilter[]).map((s) => {
            const active = statusFilter === s;
            return (
              <TouchableOpacity
                key={s}
                activeOpacity={0.8}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setStatusFilter(s)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {s}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Unit Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.chip, unitFilter === 'all' && styles.chipActive]}
            onPress={() => setUnitFilter('all')}
          >
            <Text style={[styles.chipText, unitFilter === 'all' && styles.chipTextActive]}>
              All Units
            </Text>
          </TouchableOpacity>
          {units.map((u) => {
            const active = unitFilter === u.id;
            return (
              <TouchableOpacity
                key={u.id}
                activeOpacity={0.8}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setUnitFilter(u.id)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {u.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Summary Stats */}
        <View style={styles.statsStrip}>
          <StatTile label="Readings" value={String(stats.count)} />
          <StatTile label="Min" value={stats.min !== null ? `${stats.min.toFixed(1)}°` : '—'} />
          <StatTile label="Avg" value={stats.avg !== null ? `${stats.avg.toFixed(1)}°` : '—'} />
          <StatTile label="Max" value={stats.max !== null ? `${stats.max.toFixed(1)}°` : '—'} />
        </View>

        {/* Trend Chart & Analysis */}
        {trendSummary ? (
          <TemperatureTrendChart logs={filteredLogs} summary={trendSummary} />
        ) : null}

        {/* History List */}
        <View style={styles.list}>
          {filteredLogs.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No matching readings</Text>
              <Text style={styles.emptySub}>
                Adjust or clear your filters to view previous records.
              </Text>
            </View>
          ) : (
            filteredLogs.map((log) => {
              const badge = getStatusBadge(log.status);
              return (
                <View key={log.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.cardInfo}>
                      <Text style={styles.unitName}>{log.unitName}</Text>
                      <Text style={styles.dateMeta}>
                        {log.recordedDate}  •  {log.recordedTime}
                      </Text>
                    </View>
                    <View style={[styles.tempPill, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.tempVal, { color: badge.fg }]}>
                        {log.temperatureC.toFixed(1)}°C
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.notes}>{log.notes}</Text>
                  <View style={styles.cardFooter}>
                    <Text style={[styles.statusTag, { color: badge.fg }]}>
                      {log.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <PdfReportModal
        visible={reportModalVisible}
        logs={filteredLogs}
        onClose={() => setReportModalVisible(false)}
      />
      <ExcelReportModal
        visible={excelModalVisible}
        logs={filteredLogs}
        onClose={() => setExcelModalVisible(false)}
      />
    </View>
  );
}

function StatTile({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={styles.statTile}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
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
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  clearBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  clearText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  pdfBtn: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  excelBtn: {
    backgroundColor: colors.accentBlue,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  pdfText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.sm + 2,
  },
  chipRow: {
    gap: spacing.xs + 2,
    marginBottom: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  chipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  statsStrip: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  statLabel: {
    ...typography.micro,
    color: colors.textMuted,
    marginBottom: 2,
  },
  statValue: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  list: {
    gap: spacing.sm + 2,
  },
  card: {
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
    marginBottom: 6,
    gap: spacing.sm,
  },
  cardInfo: {
    flex: 1,
  },
  unitName: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  dateMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  tempPill: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radii.md,
  },
  tempVal: {
    ...typography.subhead,
    fontWeight: '800',
  },
  notes: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardFooter: {
    marginTop: spacing.xs + 2,
    alignItems: 'flex-end',
  },
  statusTag: {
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
    textAlign: 'center',
  },
});
