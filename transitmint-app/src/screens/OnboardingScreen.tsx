import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface OnboardingSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  accentBg: string;
  accentColor: string;
  highlights: string[];
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'passes',
    eyebrow: 'DIGITAL PASSES',
    title: 'Mint Your Pass in Seconds',
    description:
      'Create single-ride, daily, or monthly passes for Metro, Bus, and Rail—cached offline so you board even without signal.',
    icon: '▣',
    accentBg: colors.mintSoft,
    accentColor: colors.primaryDark,
    highlights: ['Offline QR access', 'Zones 1–3 multi-modal'],
  },
  {
    id: 'routes',
    eyebrow: 'LIVE ROUTES',
    title: 'Plan Smarter, Beat Delays',
    description:
      'Compare fastest, cheapest, and lowest-CO₂ journeys with real-time departures and instant service disruption alerts.',
    icon: '◎',
    accentBg: colors.accentBlueTint,
    accentColor: colors.accentBlue,
    highlights: ['Live ETAs nearby', 'Smart delay alerts'],
  },
  {
    id: 'wallet',
    eyebrow: 'WALLET & ECO IMPACT',
    title: 'Track Fares & Carbon Saved',
    description:
      'Top up effortlessly, review itemized trip receipts, earn commuter points, and watch your monthly CO₂ savings grow.',
    icon: '₹',
    accentBg: colors.accentAmberTint,
    accentColor: colors.accentAmber,
    highlights: ['Instant top-ups', 'Monthly CO₂ insights'],
  },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps): React.JSX.Element {
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === SLIDES.length - 1;

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>): void => {
    const nextIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (nextIndex >= 0 && nextIndex < SLIDES.length) {
      setActiveIndex(nextIndex);
    }
  };

  const goToSlide = (index: number): void => {
    listRef.current?.scrollToIndex({ index, animated: true });
    setActiveIndex(index);
  };

  const handleNext = (): void => {
    if (isLastSlide) {
      onComplete();
    } else {
      goToSlide(activeIndex + 1);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.brandChip}>
          <View style={styles.brandDot} />
          <Text style={styles.brandText}>TransitMint</Text>
        </View>

        {!isLastSlide && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            activeOpacity={0.75}
            onPress={onComplete}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <View style={[styles.visualCard, { backgroundColor: item.accentBg }]}>
              <View style={[styles.iconCircle, { borderColor: item.accentColor }]}>
                <Text style={[styles.iconGlyph, { color: item.accentColor }]}>{item.icon}</Text>
              </View>
              <View style={styles.highlightRow}>
                {item.highlights.map((label) => (
                  <View key={label} style={styles.highlightPill}>
                    <Text style={[styles.highlightText, { color: item.accentColor }]}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.eyebrow}>{item.eyebrow}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />

      <View style={styles.bottomBar}>
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, index) => {
            const active = index === activeIndex;
            return (
              <TouchableOpacity
                key={slide.id}
                accessibilityRole="button"
                accessibilityLabel={`Go to slide ${index + 1}`}
                onPress={() => goToSlide(index)}
                style={[styles.dot, active && styles.dotActive]}
              />
            );
          })}
        </View>

        <View style={styles.buttonsRow}>
          {activeIndex > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.8}
              style={styles.secondaryButton}
              onPress={() => goToSlide(activeIndex - 1)}
            >
              <Text style={styles.secondaryButtonText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.spacer} />
          )}

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            style={styles.primaryButton}
            onPress={handleNext}
          >
            <Text style={styles.primaryButtonText}>
              {isLastSlide ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  brandText: {
    ...typography.subhead,
    color: colors.primaryDark,
    fontWeight: '800',
  },
  skipText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  slide: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  visualCard: {
    width: '100%',
    borderRadius: radii.xxl,
    paddingVertical: spacing.xxl + 12,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadow.card,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  iconGlyph: {
    fontSize: 40,
    fontWeight: '800',
  },
  highlightRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  highlightPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  highlightText: {
    ...typography.caption,
    fontWeight: '700',
  },
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    letterSpacing: 1.2,
    marginBottom: spacing.xs + 2,
  },
  title: {
    ...typography.display,
    fontSize: 26,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm + 2,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 22,
  },
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 26,
    backgroundColor: colors.primaryDark,
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...typography.subhead,
    color: colors.textPrimary,
  },
  primaryButton: {
    flex: 1.6,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    ...shadow.hero,
  },
  primaryButtonText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
});
