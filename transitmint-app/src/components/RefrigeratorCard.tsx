import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RefrigeratorUnit, UnitStatus } from '../data/mockRefrigerators';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface RefrigeratorCardProps {
  unit: RefrigeratorUnit;
  onPress: (unit: RefrigeratorUnit) => void;
}

function getStatusPalette(status: UnitStatus): { bg: string; fg: string; dot: string } {
  switch (status) {
    case 'Normal':
      return { bg: colors.mintSoft, fg: colors.success, dot: colors.success };
    case 'Warning':
      return { bg: colors.accentAmberTint, fg: colors.warning, dot: colors.warning };
    case 'Critical':
      return { bg: colors.dangerTint, fg: colors.danger, dot: colors.danger };
  }
}

export function RefrigeratorCard({ unit, onPress }: RefrigeratorCardProps): React.JSX.Element {
  const palette = getStatusPalette(unit.status);
  const span = Math.max(1, unit.maxSafeC - unit.minSafeC);
  const normalized = Math.max(0.04, Math.min(0.96, (unit.currentTempC - unit.minSafeC) / span));

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={`${unit.name}, ${unit.currentTempC} degrees Celsius, status ${unit.status}`}
      style={[
        styles.card,
        unit.status === 'Critical' && styles.cardCritical,
      ]}
      onPress={() => onPress(unit)}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{unit.name}</Text>
          <Text style={styles.location}>{unit.location}</Text>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: palette.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: palette.dot }]} />
          <Text style={[styles.statusText, { color: palette.fg }]}>{unit.status}</Text>
        </View>
      </View>

      <View style={styles.tempRow}>
        <Text style={[styles.tempValue, { color: unit.status === 'Normal' ? colors.primaryDark : palette.fg }]}>
          {unit.currentTempC.toFixed(1)}°C
        </Text>
        <View style={styles.metaColumn}>
          <Text style={styles.metaText}>
            Target {unit.minSafeC}°C to {unit.maxSafeC}°C
          </Text>
          <Text style={styles.metaSub}>
            Humidity {unit.humidityPct}% • Updated {unit.lastUpdated}
          </Text>
        </View>
      </View>

      <View style={styles.rangeTrack}>
        <View style={styles.rangeSafeZone} />
        <View
          style={[
            styles.rangeMarker,
            {
              left: `${Math.round(normalized * 100)}%`,
              backgroundColor: palette.dot,
            },
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <View style={[styles.doorChip, unit.doorStatus === 'Open' && styles.doorChipOpen]}>
          <Text style={[styles.doorText, unit.doorStatus === 'Open' && styles.doorTextOpen]}>
            Door: {unit.doorStatus}
          </Text>
        </View>
        <Text style={styles.detailsHint}>View readings →</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardCritical: {
    borderColor: '#FCA5A5',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm + 4,
  },
  titleBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  location: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  tempValue: {
    ...typography.display,
    fontSize: 32,
  },
  metaColumn: {
    flex: 1,
    alignItems: 'flex-end',
  },
  metaText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  metaSub: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  rangeTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 4,
    justifyContent: 'center',
  },
  rangeSafeZone: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.mintTint,
  },
  rangeMarker: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  doorChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  doorChipOpen: {
    backgroundColor: colors.dangerTint,
  },
  doorText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  doorTextOpen: {
    color: colors.danger,
  },
  detailsHint: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
});
