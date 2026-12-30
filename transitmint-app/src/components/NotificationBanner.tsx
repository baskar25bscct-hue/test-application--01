import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppNotification } from '../services/notificationService';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface NotificationBannerProps {
  notification: AppNotification | null;
  onDismiss: () => void;
}

export function NotificationBanner({
  notification,
  onDismiss,
}: NotificationBannerProps): React.JSX.Element | null {
  const translateY = useRef(new Animated.Value(-120)).current;

  useEffect(() => {
    if (!notification) return;

    Animated.spring(translateY, {
      toValue: 0,
      tension: 70,
      friction: 9,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(translateY, {
        toValue: -120,
        duration: 240,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onDismiss();
      });
    }, 4200);

    return () => clearTimeout(timer);
  }, [notification, onDismiss, translateY]);

  if (!notification) return null;

  const isCritical = notification.severity === 'Critical';
  const isWarning = notification.severity === 'Warning';

  const accentColor = isCritical
    ? colors.danger
    : isWarning
    ? colors.warning
    : colors.primary;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { transform: [{ translateY }] },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        accessibilityRole="alert"
        accessibilityLabel={`${notification.title}. ${notification.body}`}
        style={[styles.banner, { borderLeftColor: accentColor }]}
        onPress={onDismiss}
      >
        <View style={[styles.iconCircle, { backgroundColor: isCritical ? colors.dangerTint : isWarning ? colors.accentAmberTint : colors.mintSoft }]}>
          <Text style={styles.icon}>
            {isCritical ? '🚨' : isWarning ? '⚠️' : '🔔'}
          </Text>
        </View>

        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {notification.title}
            </Text>
            <Text style={styles.time}>{notification.timestamp}</Text>
          </View>
          <Text style={styles.body} numberOfLines={2}>
            {notification.body}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    zIndex: 50,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 5,
    gap: spacing.sm + 2,
    ...shadow.hero,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
  copy: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
    gap: spacing.sm,
  },
  title: {
    ...typography.subhead,
    color: colors.textPrimary,
    fontWeight: '800',
    flex: 1,
  },
  time: {
    ...typography.micro,
    color: colors.textMuted,
  },
  body: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 16,
  },
});
