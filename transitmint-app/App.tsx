import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActivityLogModal } from './src/components/ActivityLogModal';
import { BottomTabBar, TabKey } from './src/components/BottomTabBar';
import {
  INITIAL_ALERTS,
  INITIAL_REFRIGERATORS,
  RefrigeratorUnit,
  TempAlert,
} from './src/data/mockRefrigerators';
import { INITIAL_TEMP_LOGS, TemperatureLog } from './src/data/mockTemperatureLogs';
import { LoginScreen } from './src/screens/LoginScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { RefrigeratorDashboardScreen } from './src/screens/RefrigeratorDashboardScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { SafetyRulesScreen } from './src/screens/SafetyRulesScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { TemperatureHistoryScreen } from './src/screens/TemperatureHistoryScreen';
import { TemperatureLogScreen } from './src/screens/TemperatureLogScreen';
import { AuthSession, logoutSession } from './src/services/authService';
import { getPermissionSummary, getRoleLabel, hasPermission } from './src/utils/permissions';
import { colors, radii, shadow, spacing, typography } from './src/theme/tokens';

type AppStage = 'splash' | 'onboarding' | 'login' | 'register' | 'main';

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
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [units, setUnits] = useState<RefrigeratorUnit[]>(INITIAL_REFRIGERATORS);
  const [alerts, setAlerts] = useState<TempAlert[]>(INITIAL_ALERTS);
  const [logs, setLogs] = useState<TemperatureLog[]>(INITIAL_TEMP_LOGS);

  const handleAddTemperatureLog = (newLog: TemperatureLog): void => {
    setLogs((prev) => [newLog, ...prev]);

    setUnits((prev) =>
      prev.map((unit) =>
        unit.id === newLog.unitId
          ? {
              ...unit,
              currentTempC: newLog.temperatureC,
              status: newLog.status,
              lastUpdated: 'Just now',
              recentTempsC: [...unit.recentTempsC.slice(-5), newLog.temperatureC],
            }
          : unit
      )
    );

    if (newLog.status === 'Warning' || newLog.status === 'Critical') {
      const flaggedAlert: TempAlert = {
        id: `al-log-${Date.now()}`,
        unitId: newLog.unitId,
        unitName: newLog.unitName,
        severity: newLog.status === 'Critical' ? 'Critical' : 'Warning',
        message: `Logged ${newLog.temperatureC.toFixed(1)}°C — ${newLog.notes}`,
        timeAgo: 'Just now',
        acknowledged: false,
      };
      setAlerts((prev) => [flaggedAlert, ...prev].slice(0, 10));
    }
  };

  const handleLogout = (): void => {
    Alert.alert('Log out', 'Are you sure you want to end your current session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          logoutSession();
          setSession(null);
          setActiveTab('home');
          setStage('login');
        },
      },
    ]);
  };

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
        <OnboardingScreen onComplete={() => setStage('login')} />
      </SafeAreaView>
    );
  }

  if (stage === 'login') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <LoginScreen
          onAuthenticated={(authSession) => {
            setSession(authSession);
            setStage('main');
          }}
          onGoToRegister={() => setStage('register')}
          onContinueGuest={() => {
            setSession(null);
            setStage('main');
          }}
        />
      </SafeAreaView>
    );
  }

  if (stage === 'register') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <RegisterScreen
          onRegistered={(authSession) => {
            setSession(authSession);
            setStage('main');
          }}
          onGoToLogin={() => setStage('login')}
          onContinueGuest={() => {
            setSession(null);
            setStage('main');
          }}
        />
      </SafeAreaView>
    );
  }

  const activeRole = session?.user.role ?? 'user';
  const canViewAudit = hasPermission(activeRole, 'view_audit_log');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.body}>
        {activeTab === 'home' ? (
          <RefrigeratorDashboardScreen
            userName={session?.user.firstName}
            role={activeRole}
            units={units}
            alerts={alerts}
            onUnitsChange={setUnits}
            onAlertsChange={setAlerts}
            onLogCreated={(log) => setLogs((prev) => [log, ...prev])}
          />
        ) : activeTab === 'passes' ? (
          <TemperatureLogScreen
            units={units}
            logs={logs}
            onAddLog={handleAddTemperatureLog}
          />
        ) : activeTab === 'routes' ? (
          <SafetyRulesScreen role={activeRole} />
        ) : activeTab === 'wallet' ? (
          <TemperatureHistoryScreen units={units} logs={logs} />
        ) : (
          <View style={styles.placeholderWrap}>
            <View style={styles.placeholderCard}>
              <Text style={styles.tag}>{TAB_PLACEHOLDERS[activeTab].tag}</Text>
              <Text style={styles.title}>{TAB_PLACEHOLDERS[activeTab].title}</Text>
              <Text style={styles.subtitle}>
                {session
                  ? `${session.user.fullName} (${session.user.email})\nRole: ${getRoleLabel(activeRole)}\n\n${getPermissionSummary(activeRole)}`
                  : `Browsing as Guest (${getRoleLabel('user')}).\n\n${getPermissionSummary('user')}`}
              </Text>

              {activeTab === 'profile' && (
                <View style={styles.profileActions}>
                  {session ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.logoutButton}
                      onPress={handleLogout}
                    >
                      <Text style={styles.logoutText}>Log Out</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.replayButton}
                      onPress={() => setStage('login')}
                    >
                      <Text style={styles.replayText}>Sign In</Text>
                    </TouchableOpacity>
                  )}

                  {canViewAudit ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.secondaryAction}
                      onPress={() => setActivityModalVisible(true)}
                    >
                      <Text style={styles.secondaryActionText}>View Activity Log</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={styles.secondaryAction}
                    onPress={() => setStage('onboarding')}
                  >
                    <Text style={styles.secondaryActionText}>Replay Onboarding</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
      <BottomTabBar activeTab={activeTab} onSelect={setActiveTab} />
      <ActivityLogModal
        visible={activityModalVisible}
        onClose={() => setActivityModalVisible(false)}
      />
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
  profileActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  replayButton: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
  },
  replayText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
  logoutButton: {
    backgroundColor: colors.dangerTint,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
  },
  logoutText: {
    ...typography.subhead,
    color: colors.danger,
  },
  secondaryAction: {
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.pill,
  },
  secondaryActionText: {
    ...typography.subhead,
    color: colors.primaryDark,
  },
});
