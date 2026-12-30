import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme/tokens';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps): React.JSX.Element {
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 65,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: 2100,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(onFinish, 2250);
    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, onFinish, progress, textOpacity]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <TouchableOpacity
      activeOpacity={1}
      accessibilityRole="button"
      accessibilityLabel="Skip splash screen"
      style={styles.container}
      onPress={onFinish}
    >
      <View style={styles.ringOuter} />
      <View style={styles.ringInner} />

      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        <View style={styles.logoCard}>
          <Text style={styles.logoGlyph}>TM</Text>
          <View style={styles.logoAccentBar} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.copyWrap, { opacity: textOpacity }]}>
        <Text style={styles.title}>TransitMint</Text>
        <Text style={styles.tagline}>Smart passes. Effortless commutes.</Text>
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.versionText}>Android Edition • v1.0.0</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  ringOuter: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.14)',
  },
  ringInner: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.22)',
    backgroundColor: 'rgba(13, 148, 136, 0.12)',
  },
  logoWrap: {
    marginBottom: spacing.lg,
  },
  logoCard: {
    width: 96,
    height: 96,
    borderRadius: radii.xxl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  logoGlyph: {
    fontSize: 34,
    fontWeight: '900',
    color: colors.primaryDark,
    letterSpacing: -1,
  },
  logoAccentBar: {
    marginTop: 4,
    width: 32,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  copyWrap: {
    alignItems: 'center',
  },
  title: {
    ...typography.display,
    fontSize: 34,
    color: '#FFFFFF',
    marginBottom: spacing.xs + 2,
  },
  tagline: {
    ...typography.body,
    color: colors.mintBright,
    letterSpacing: 0.2,
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xxl + 16,
    width: '72%',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  versionText: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.6)',
  },
});
