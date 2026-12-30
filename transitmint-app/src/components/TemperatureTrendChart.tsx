import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { UnitStatus } from '../data/mockRefrigerators';
import { TemperatureLog } from '../data/mockTemperatureLogs';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';
import { TrendSummary } from '../utils/trendAnalysis';

interface TemperatureTrendChartProps {
  logs: TemperatureLog[];
  summary: TrendSummary;
}

function getBarColor(status: UnitStatus): string {
  switch (status) {
    case 'Normal':
      return colors.success;
    case 'Warning':
      return colors.warning;
    case 'Critical':
      return colors.danger;
  }
}

export function TemperatureTrendChart({
  logs,
  summary,
}: TemperatureTrendChartProps): React.JSX.Element {
  const ordered = [...logs].sort((a, b) => a.createdAt - b.createdAt).slice(-8);
  const temps = ordered.map((l) => l.temperatureC);
  const minVal = Math.min(...temps);
  const maxVal = Math.max(...temps);
  const range = Math.max(1, maxVal - minVal);

  const trendBadgeStyle =
    summary.trendDirection === 'Rising'
      ? { bg: colors.dangerTint, fg: colors.danger, arrow: '↑' }
      : summary.trendDirection === 'Falling'
      ? { bg: colors.accentBlueTint, fg: colors.accentBlue, arrow: '↓' }
      : { bg: colors.mintSoft, fg: colors.success, arrow: '→' };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>TREND ANALYSIS</Text>
          <Text style={styles.title}>Temperature Chart</Text>
        </View>
        <View style={[styles.trendBadge, { backgroundColor: trendBadgeStyle.bg }]}>
          <Text style={[styles.trendBadgeText, { color: trendBadgeStyle.fg }]}>
            {trendBadgeStyle.arrow} {summary.trendDirection} (
            {summary.deltaC > 0 ? `+${summary.deltaC}` : summary.deltaC}°C)
          </Text>
        </View>
      </View>

      {/* Bar Chart */}
      <View style={styles.chartArea}>
        {ordered.map((log) => {
          const normalized = (log.temperatureC - minVal) / range;
          const barHeight = Math.round(24 + normalized * 84);
          return (
            <View key={log.id} style={styles.barCol}>
              <Text style={styles.barValue}>{log.temperatureC.toFixed(1)}°</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: barHeight,
                      backgroundColor: getBarColor(log.status),
                    },
                  ]}
                />
              </View>
              <Text style={styles.barDate}>{log.recordedDate.slice(5)}</Text>
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <LegendItem color={colors.success} label="Normal" />
        <LegendItem color={colors.warning} label="Warning" />
        <LegendItem color={colors.danger} label="Critical" />
        <Text style={styles.safeRate}>{summary.safePct}% in safe zone</Text>
      </View>

      {/* Insight Box */}
      <View style={styles.insightBox}>
        <Text style={styles.insightText}>{summary.insight}</Text>
      </View>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }): React.JSX.Element {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  trendBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  trendBadgeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 152,
    paddingTop: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.sm + 2,
    gap: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barValue: {
    ...typography.micro,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    width: '68%',
    maxWidth: 28,
    height: 112,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  barDate: {
    ...typography.micro,
    color: colors.textMuted,
    marginTop: 4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
    marginBottom: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  safeRate: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
    marginLeft: 'auto',
  },
  insightBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  insightText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
