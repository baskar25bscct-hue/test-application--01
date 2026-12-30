import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { BottomTabBar, TabKey } from './src/components/BottomTabBar';
import { HomeScreen } from './src/screens/HomeScreen';
import { colors, radii, shadow, spacing, typography } from './src/theme/tokens';

const TAB_PLACEHOLDERS: Record<Exclude<TabKey, 'home'>, { title: string; subtitle: string; tag: string }> = {
  passes: {
    tag: 'PASS STUDIO',
    title: 'Mint & Manage Passes',
    subtitle: 'Choose Single, Day, Weekly, or Monthly passes across Metro, Bus, and Rail with offline QR access.',
  },
  routes: {
    tag: 'ROUTE PLANNER',
    title: 'Compare Live Routes',
    subtitle: 'Search destinations, compare fastest vs. lowest-CO₂ itineraries, and track real-time arrivals.',
  },
  wallet: {
    tag: 'TRANSIT WALLET',
    title: 'Balance & Trip Ledger',
    subtitle: 'Top up instantly, manage auto-reload thresholds, and review fare receipts and rewards.',
  },
  profile: {
    tag: 'COMMUTER PROFILE',
    title: 'Preferences & Alerts',
    subtitle: 'Manage saved places, delay notifications, accessibility settings, and app theme.',
  },
};

export default function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.body}>
        {activeTab === 'home' ? (
          <HomeScreen onNavigate={setActiveTab} />
        ) : (
          <View style={styles.placeholderWrap}>
            <View style={styles.placeholderCard}>
              <Text style={styles.tag}>{TAB_PLACEHOLDERS[activeTab].tag}</Text>
              <Text style={styles.title}>{TAB_PLACEHOLDERS[activeTab].title}</Text>
              <Text style={styles.subtitle}>{TAB_PLACEHOLDERS[activeTab].subtitle}</Text>
            </View>
          </View>
        )}
      </View>
      <BottomTabBar activeTab={activeTab} onSelect={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
  },
  placeholderWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  placeholderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  tag: {
    ...typography.micro,
    color: colors.primary,
    backgroundColor: colors.mintTint,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
