import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBar, TabKey } from './src/components/BottomTabBar';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { colors, radii, shadow, spacing, typography } from './src/theme/tokens';

type AppStage = 'splash' | 'onboarding' | 'main';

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
  const [stage, setStage] = useState<AppStage>('splash');
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  if (stage === 'splash') {
    return (
      <View style={styles.splashRoot}>
        <StatusBar style="light" />
        <SplashScreen onFinish={() => setStage('onboarding')} />
      </View>
    );
  }

  if (stage === 'onboarding') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <OnboardingScreen onComplete={() => setStage('main')} />
      </SafeAreaView>
    );
  }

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

              {activeTab === 'profile' && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.replayButton}
                  onPress={() => setStage('onboarding')}
                >
                  <Text style={styles.replayText}>Replay Onboarding</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>
      <BottomTabBar activeTab={activeTab} onSelect={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashRoot: {
    flex: 1,
    backgroundColor: colors.primaryDark,
  },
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
  replayButton: {
    marginTop: spacing.lg,
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
  },
  replayText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
});
