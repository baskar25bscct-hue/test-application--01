import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AuthSession, loginAccount } from '../services/authService';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';
import { sanitizeEmail, validateEmail } from '../utils/validation';

interface LoginScreenProps {
  onAuthenticated: (session: AuthSession) => void;
  onGoToRegister: () => void;
  onContinueGuest: () => void;
}

export function LoginScreen({
  onAuthenticated,
  onGoToRegister,
  onContinueGuest,
}: LoginScreenProps): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();

  const fillDemoAccount = (): void => {
    setEmail('aarav@transitmint.app');
    setPassword('Mint@2026');
    setEmailError(undefined);
    setAuthError(undefined);
  };

  const handleLogin = (): void => {
    setAuthError(undefined);
    const eErr = validateEmail(email);
    setEmailError(eErr);

    if (eErr) return;
    if (!password) {
      setAuthError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const result = loginAccount(email, password);
      setSubmitting(false);

      if (!result.ok) {
        setAuthError(result.error);
        return;
      }

      setPassword('');
      if (!rememberEmail) {
        setEmail('');
      }
      onAuthenticated(result.session);
    }, 550);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandBadge}>
              <Text style={styles.brandBadgeText}>TM</Text>
            </View>
            <Text style={styles.brandName}>TransitMint</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" onPress={onContinueGuest}>
            <Text style={styles.skipText}>Guest</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Sign in to access your active transit pass, wallet balance, and trip history.
        </Text>

        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.8}
          style={styles.demoBanner}
          onPress={fillDemoAccount}
        >
          <Text style={styles.demoLabel}>DEMO ADMIN ACCOUNT (TAP TO FILL)</Text>
          <Text style={styles.demoText}>aarav@transitmint.app  •  Mint@2026</Text>
          <Text style={styles.demoSub}>Regular user: priya@transitmint.app • User@2026</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          {authError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{authError}</Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={(text) => {
                setEmail(sanitizeEmail(text));
                if (emailError) setEmailError(undefined);
              }}
              placeholder="you@example.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              style={[styles.input, emailError && styles.inputError]}
            />
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (authError) setAuthError(undefined);
                }}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                style={styles.passwordInput}
              />
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.toggleBtn}
              >
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: rememberEmail }}
            activeOpacity={0.8}
            style={styles.rememberRow}
            onPress={() => setRememberEmail((prev) => !prev)}
          >
            <View style={[styles.checkbox, rememberEmail && styles.checkboxChecked]}>
              {rememberEmail ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.rememberText}>Remember my email on this device</Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={submitting}
            style={[styles.submitButton, submitting && styles.submitDisabled]}
            onPress={handleLogin}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>New to TransitMint?</Text>
            <TouchableOpacity accessibilityRole="button" onPress={onGoToRegister}>
              <Text style={styles.switchLink}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.securityNote}>
          <Text style={styles.securityIcon}>🛡</Text>
          <Text style={styles.securityText}>
            Protected with salted hash verification, session expiry (1 hr), and brute-force lockout.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeText: {
    ...typography.caption,
    color: colors.mintBright,
    fontWeight: '900',
  },
  brandName: {
    ...typography.heading,
    color: colors.primaryDark,
  },
  skipText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  title: {
    ...typography.display,
    fontSize: 28,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  demoBanner: {
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: radii.lg,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  demoLabel: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  demoText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  demoSub: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  errorBanner: {
    backgroundColor: colors.dangerTint,
    borderRadius: radii.md,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    ...typography.body,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: 4,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: spacing.sm + 4,
    ...typography.body,
    color: colors.textPrimary,
  },
  toggleBtn: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  toggleText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  rememberText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  submitButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    ...shadow.hero,
  },
  submitDisabled: {
    opacity: 0.75,
  },
  submitText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  switchPrompt: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  switchLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  securityIcon: {
    fontSize: 14,
  },
  securityText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
