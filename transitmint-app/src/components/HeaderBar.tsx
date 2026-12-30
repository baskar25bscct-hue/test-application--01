import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface HeaderBarProps {
  name: string;
  tier: string;
  hasUnreadAlerts?: boolean;
  onPressAlerts?: () => void;
}

export function HeaderBar({
  name,
  tier,
  hasUnreadAlerts = true,
  onPressAlerts,
}: HeaderBarProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Good morning,</Text>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.tierPill}>
            <Text style={styles.tierText}>{tier}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        activeOpacity={0.75}
        style={styles.iconButton}
        onPress={onPressAlerts}
      >
        <Text style={styles.bellIcon}>🔔</Text>
        {hasUnreadAlerts && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    ...typography.title,
    color: colors.textPrimary,
  },
  tierPill: {
    backgroundColor: colors.mintTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  tierText: {
    ...typography.micro,
    color: colors.primaryDark,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  bellIcon: {
    fontSize: 18,
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
});
