import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActivePassCard } from '../components/ActivePassCard';
import { TabKey } from '../components/BottomTabBar';
import { HeaderBar } from '../components/HeaderBar';
import { NearbyStopsSection } from '../components/NearbyStopsSection';
import { QRPassModal } from '../components/QRPassModal';
import { RecentTripsSection } from '../components/RecentTripsSection';
import { QuickActionKey, WalletSummaryCard } from '../components/WalletSummaryCard';
import {
  activePass,
  nearbyStops,
  recentTrips,
  serviceAlert,
  userSummary,
} from '../data/mockTransit';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface HomeScreenProps {
  onNavigate: (tab: TabKey) => void;
  userName?: string;
}

export function HomeScreen({ onNavigate, userName }: HomeScreenProps): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState('');
  const [qrVisible, setQrVisible] = useState(false);

  const handleQuickAction = (action: QuickActionKey): void => {
    switch (action) {
      case 'topup':
        onNavigate('wallet');
        break;
      case 'mint':
        onNavigate('passes');
        break;
      case 'routes':
        onNavigate('routes');
        break;
      case 'history':
        onNavigate('wallet');
        break;
    }
  };

  const filteredStops = searchQuery.trim()
    ? nearbyStops.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.line.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : nearbyStops;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <HeaderBar
          name={userName || userSummary.firstName}
          tier={userSummary.tier}
          onPressAlerts={() => onNavigate('profile')}
        />

        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Where are you heading today?"
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.alertBanner}>
          <Text style={styles.alertIcon}>!</Text>
          <View style={styles.alertCopy}>
            <Text style={styles.alertLine}>{serviceAlert.line}</Text>
            <Text style={styles.alertText}>{serviceAlert.message}</Text>
          </View>
        </View>

        <ActivePassCard pass={activePass} onPressQR={() => setQrVisible(true)} />

        <WalletSummaryCard
          balance={userSummary.walletBalance}
          co2SavedKg={userSummary.co2SavedThisMonthKg}
          tripsThisWeek={userSummary.tripsThisWeek}
          onAction={handleQuickAction}
        />

        <NearbyStopsSection stops={filteredStops} />

        <RecentTripsSection trips={recentTrips} />
      </ScrollView>

      <QRPassModal visible={qrVisible} pass={activePass} onClose={() => setQrVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    gap: spacing.sm,
    ...shadow.card,
  },
  searchIcon: {
    fontSize: 18,
    color: colors.textMuted,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 2,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accentAmberTint,
    borderRadius: radii.lg,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: spacing.sm + 2,
  },
  alertIcon: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: colors.warning,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '800',
    fontSize: 13,
  },
  alertCopy: {
    flex: 1,
  },
  alertLine: {
    ...typography.caption,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 1,
  },
  alertText: {
    ...typography.caption,
    color: '#78350F',
    lineHeight: 17,
  },
});
