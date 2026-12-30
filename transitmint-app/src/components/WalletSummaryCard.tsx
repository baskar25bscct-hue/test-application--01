import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

export type QuickActionKey = 'topup' | 'mint' | 'routes' | 'history';

interface WalletSummaryCardProps {
  balance: number;
  co2SavedKg: number;
  tripsThisWeek: number;
  onAction: (action: QuickActionKey) => void;
}

const ACTIONS: { key: QuickActionKey; label: string; icon: string; bg: string }[] = [
  { key: 'topup', label: 'Top Up', icon: '＋', bg: colors.mintSoft },
  { key: 'mint', label: 'Mint Pass', icon: '🎟', bg: colors.accentBlueTint },
  { key: 'routes', label: 'Routes', icon: '🧭', bg: colors.accentAmberTint },
  { key: 'history', label: 'Trips', icon: '🕒', bg: colors.surfaceMuted },
];

export function WalletSummaryCard({
  balance,
  co2SavedKg,
  tripsThisWeek,
  onAction,
}: WalletSummaryCardProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Wallet Balance</Text>
          <Text style={styles.statValue}>₹{balance.toFixed(2)}</Text>
          <Text style={styles.statSub}>{tripsThisWeek} trips this week</Text>
        </View>

        <View style={[styles.statCard, styles.ecoCard]}>
          <Text style={[styles.statLabel, styles.ecoLabel]}>CO₂ Saved</Text>
          <Text style={[styles.statValue, styles.ecoValue]}>{co2SavedKg.toFixed(1)} kg</Text>
          <Text style={styles.ecoSub}>vs. driving this month</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.key}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            activeOpacity={0.75}
            style={styles.actionItem}
            onPress={() => onAction(action.key)}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: action.bg }]}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  ecoCard: {
    backgroundColor: colors.mintSoft,
    borderColor: '#A7F3D0',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  ecoLabel: {
    color: colors.primaryDark,
  },
  statValue: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  ecoValue: {
    color: colors.primaryDark,
  },
  statSub: {
    ...typography.caption,
    color: colors.textMuted,
  },
  ecoSub: {
    ...typography.caption,
    color: colors.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  actionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  actionIconWrap: {
    width: 46,
    height: 46,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 20,
    color: colors.primaryDark,
  },
  actionLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});
