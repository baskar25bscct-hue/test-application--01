import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

export type TabKey = 'home' | 'passes' | 'routes' | 'wallet' | 'profile';

interface BottomTabBarProps {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'passes', label: 'Passes', icon: '▣' },
  { key: 'routes', label: 'Routes', icon: '◎' },
  { key: 'wallet', label: 'Wallet', icon: '₹' },
  { key: 'profile', label: 'Profile', icon: '●' },
];

export function BottomTabBar({ activeTab, onSelect }: BottomTabBarProps): React.JSX.Element {
  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <TouchableOpacity
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              activeOpacity={0.8}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => onSelect(tab.key)}
            >
              <Text style={[styles.icon, isActive && styles.activeIcon]}>{tab.icon}</Text>
              <Text style={[styles.label, isActive && styles.activeLabel]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.hero,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radii.xl,
  },
  activeTab: {
    backgroundColor: colors.primaryDark,
  },
  icon: {
    fontSize: 16,
    color: colors.textMuted,
    marginBottom: 2,
  },
  activeIcon: {
    color: colors.mintBright,
  },
  label: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  activeLabel: {
    color: '#FFFFFF',
  },
});
