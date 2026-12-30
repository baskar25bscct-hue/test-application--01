import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RecentTrip, TransitMode } from '../data/mockTransit';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface RecentTripsSectionProps {
  trips: RecentTrip[];
}

function getModeGlyph(mode: TransitMode): string {
  switch (mode) {
    case 'Metro':
      return 'M';
    case 'Bus':
      return 'B';
    case 'Rail':
      return 'R';
  }
}

export function RecentTripsSection({ trips }: RecentTripsSectionProps): React.JSX.Element {
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Recent Trips</Text>

      <View style={styles.card}>
        {trips.map((trip, index) => (
          <View
            key={trip.id}
            style={[styles.row, index < trips.length - 1 && styles.rowBorder]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{getModeGlyph(trip.mode)}</Text>
            </View>

            <View style={styles.details}>
              <Text style={styles.routeTitle}>
                {trip.from} → {trip.to}
              </Text>
              <Text style={styles.meta}>
                {trip.routeLabel} • {trip.timeLabel}
              </Text>
            </View>

            <View style={styles.amountCol}>
              <Text style={[styles.fare, trip.fare === 0 && styles.fareCovered]}>
                {trip.fare === 0 ? 'Pass' : `₹${trip.fare}`}
              </Text>
              <Text style={styles.co2}>-{trip.co2SavedKg}kg CO₂</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.sm + 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm + 4,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.mintTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.subhead,
    color: colors.primaryDark,
    fontWeight: '800',
  },
  details: {
    flex: 1,
  },
  routeTitle: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  fare: {
    ...typography.subhead,
    color: colors.textPrimary,
  },
  fareCovered: {
    color: colors.success,
  },
  co2: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
