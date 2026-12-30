import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActivePass } from '../data/mockTransit';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface QRPassModalProps {
  visible: boolean;
  pass: ActivePass;
  onClose: () => void;
}

const PATTERN = [
  1, 1, 1, 0, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 0, 1, 1, 0, 1,
  1, 1, 1, 0, 1, 1, 1, 1, 1,
  0, 1, 0, 1, 1, 0, 0, 1, 0,
  1, 0, 1, 0, 1, 1, 1, 0, 1,
  0, 1, 1, 1, 0, 1, 0, 1, 0,
  1, 1, 1, 0, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 0, 1, 1, 0, 1,
  1, 1, 1, 1, 1, 0, 1, 1, 1,
];

export function QRPassModal({ visible, pass, onClose }: QRPassModalProps): React.JSX.Element {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.overline}>SCAN AT TURNSTILE</Text>
          <Text style={styles.title}>{pass.name}</Text>
          <Text style={styles.subtitle}>
            {pass.holderName} • {pass.zones}
          </Text>

          <View style={styles.qrFrame}>
            <View style={styles.qrGrid}>
              {PATTERN.map((cell, index) => (
                <View
                  key={index}
                  style={[styles.qrCell, cell === 1 ? styles.qrDark : styles.qrLight]}
                />
              ))}
            </View>
          </View>

          <Text style={styles.token}>{pass.qrToken}</Text>
          <Text style={styles.offlineHint}>Available offline • Valid until {pass.validUntil}</Text>

          <TouchableOpacity activeOpacity={0.85} style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow.hero,
  },
  overline: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: spacing.xs,
    letterSpacing: 1.2,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  qrFrame: {
    padding: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 2,
    borderColor: colors.mintTint,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  qrGrid: {
    width: 180,
    height: 180,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  qrCell: {
    width: 20,
    height: 20,
  },
  qrDark: {
    backgroundColor: colors.primaryDark,
  },
  qrLight: {
    backgroundColor: '#FFFFFF',
  },
  token: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  offlineHint: {
    ...typography.caption,
    color: colors.success,
    marginBottom: spacing.lg,
  },
  closeButton: {
    width: '100%',
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  closeText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
});
