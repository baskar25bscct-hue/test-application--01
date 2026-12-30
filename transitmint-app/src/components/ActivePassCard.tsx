import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActivePass } from '../data/mockTransit';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface ActivePassCardProps {
  pass: ActivePass;
  onPressQR: () => void;
}

export function ActivePassCard({ pass, onPressQR }: ActivePassCardProps): React.JSX.Element {
  const progressRatio = Math.max(0.05, Math.min(1, pass.daysRemaining / pass.totalDays));

  return (
    <View style={styles.card}>
      <View style={styles.decorCircleLarge} />
      <View style={styles.decorCircleSmall} />

      <View style={styles.topRow}>
        <View>
          <Text style={styles.brand}>TRANSITMINT PASS</Text>
          <Text style={styles.passName}>{pass.name}</Text>
        </View>
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{pass.status}</Text>
        </View>
      </View>

      <View style={styles.modesRow}>
        {pass.modes.map((mode) => (
          <View key={mode} style={styles.modeChip}>
            <Text style={styles.modeChipText}>{mode}</Text>
          </View>
        ))}
        <View style={styles.zoneChip}>
          <Text style={styles.zoneChipText}>{pass.zones}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressLabels}>
          <Text style={styles.metaLabel}>Valid until {pass.validUntil}</Text>
          <Text style={styles.metaHighlight}>{pass.daysRemaining} days left</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progressRatio * 100)}%` }]} />
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.holderLabel}>PASS ID</Text>
          <Text style={styles.passId}>{pass.id}</Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Show pass QR code"
          activeOpacity={0.85}
          style={styles.qrButton}
          onPress={onPressQR}
        >
          <Text style={styles.qrButtonIcon}>⊞</Text>
          <Text style={styles.qrButtonText}>Show QR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primaryDark,
    borderRadius: radii.xxl,
    padding: spacing.lg,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    ...shadow.hero,
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    top: -70,
    right: -50,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(13, 148, 136, 0.35)',
    bottom: -45,
    left: -35,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  brand: {
    ...typography.micro,
    color: colors.mintBright,
    marginBottom: 4,
    letterSpacing: 1.1,
  },
  passName: {
    ...typography.heading,
    color: '#FFFFFF',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  statusText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  modeChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  modeChipText: {
    ...typography.caption,
    color: '#F8FAFC',
    fontWeight: '600',
  },
  zoneChip: {
    backgroundColor: 'rgba(52, 211, 153, 0.22)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  zoneChipText: {
    ...typography.caption,
    color: colors.mintBright,
    fontWeight: '700',
  },
  progressSection: {
    marginBottom: spacing.lg,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  metaLabel: {
    ...typography.caption,
    color: '#CBD5E1',
  },
  metaHighlight: {
    ...typography.caption,
    color: colors.mintBright,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  holderLabel: {
    ...typography.micro,
    color: '#94A3B8',
    marginBottom: 2,
  },
  passId: {
    ...typography.subhead,
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.pill,
    gap: 6,
  },
  qrButtonIcon: {
    fontSize: 15,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  qrButtonText: {
    ...typography.subhead,
    color: colors.primaryDark,
  },
});
