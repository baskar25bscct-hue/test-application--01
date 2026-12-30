import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NearbyStop } from '../data/mockTransit';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface NearbyStopsSectionProps {
  stops: NearbyStop[];
}

export function NearbyStopsSection({ stops }: NearbyStopsSectionProps): React.JSX.Element {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Nearby Departures</Text>
        <Text style={styles.seeAll}>Live</Text>
      </View>

      <View style={styles.list}>
        {stops.map((stop) => {
          const isDelayed = stop.status === 'Delayed';
          return (
            <View key={stop.id} style={styles.card}>
              <View style={styles.left}>
                <View style={[styles.lineDot, { backgroundColor: stop.lineColor }]} />
                <View style={styles.info}>
                  <Text style={styles.stopName}>{stop.name}</Text>
                  <Text style={styles.stopMeta}>
                    {stop.line} • {stop.mode} • {stop.distance}
                  </Text>
                </View>
              </View>

              <View style={styles.right}>
                <Text style={[styles.etaPrimary, isDelayed && styles.etaDelayed]}>
                  {stop.nextArrivalsMin[0]} min
                </Text>
                <Text style={styles.etaSecondary}>
                  then {stop.nextArrivalsMin.slice(1).join(', ')}m
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm + 2,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  seeAll: {
    ...typography.caption,
    color: colors.success,
    backgroundColor: colors.mintSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
    fontWeight: '700',
  },
  list: {
    gap: spacing.sm + 2,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm + 4,
  },
  lineDot: {
    width: 10,
    height: 36,
    borderRadius: radii.pill,
  },
  info: {
    flex: 1,
  },
  stopName: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  stopMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
    marginLeft: spacing.sm,
  },
  etaPrimary: {
    ...typography.subhead,
    color: colors.primary,
    fontWeight: '800',
  },
  etaDelayed: {
    color: colors.warning,
  },
  etaSecondary: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
