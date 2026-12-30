import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { UnitStatus } from '../data/mockRefrigerators';
import { colors, radii, spacing, typography } from '../theme/tokens';

interface UnsafeTempWarningBannerProps {
  status: Exclude<UnitStatus, 'Normal'>;
  title: string;
  reason: string;
  showActions?: boolean;
}

export function UnsafeTempWarningBanner({
  status,
  title,
  reason,
  showActions = true,
}: UnsafeTempWarningBannerProps): React.JSX.Element {
  const isCritical = status === 'Critical';

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        isCritical ? styles.criticalContainer : styles.warningContainer,
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={styles.icon}>{isCritical ? '🚨' : '⚠️'}</Text>
        <Text
          style={[
            styles.title,
            { color: isCritical ? colors.danger : colors.warning },
          ]}
        >
          {title}
        </Text>
      </View>

      <Text style={styles.reason}>{reason}</Text>

      {showActions ? (
        <View style={styles.actionsBox}>
          <Text style={styles.actionsHeading}>Recommended Action:</Text>
          <Text style={styles.actionItem}>
            {isCritical
              ? '• Inspect door seal and compressor immediately.'
              : '• Monitor unit closely and re-check in 15 minutes.'}
          </Text>
          {isCritical ? (
            <Text style={styles.actionItem}>
              • Transfer sensitive items if temperature stays unsafe.
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  criticalContainer: {
    backgroundColor: colors.dangerTint,
    borderColor: '#FCA5A5',
  },
  warningContainer: {
    backgroundColor: colors.accentAmberTint,
    borderColor: '#FDE68A',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 4,
  },
  icon: {
    fontSize: 16,
  },
  title: {
    ...typography.subhead,
    fontWeight: '800',
    flex: 1,
  },
  reason: {
    ...typography.caption,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  actionsBox: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(15, 23, 42, 0.08)',
  },
  actionsHeading: {
    ...typography.micro,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  actionItem: {
    ...typography.caption,
    color: colors.textPrimary,
    lineHeight: 17,
  },
});
