import React, { useMemo, useState } from 'react';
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
import { AuthSession, registerAccount } from '../services/authService';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';
import {
  evaluatePasswordStrength,
  RegistrationErrors,
  RegistrationField,
  sanitizeEmail,
  sanitizeName,
  sanitizePhone,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
  validateRegistrationForm,
} from '../utils/validation';

interface RegisterScreenProps {
  onRegistered: (session: AuthSession) => void;
  onGoToLogin: () => void;
  onContinueGuest: () => void;
}

const STRENGTH_COLORS = ['#E2E8F0', '#DC2626', '#D97706', '#0284C7', '#059669'] as const;

export function RegisterScreen({
  onRegistered,
  onGoToLogin,
  onContinueGuest,
}: RegisterScreenProps): React.JSX.Element {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [touched, setTouched] = useState<Partial<Record<RegistrationField, boolean>>>({});
  const [submitErrors, setSubmitErrors] = useState<RegistrationErrors>({});

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const markTouched = (field: RegistrationField): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: RegistrationField): string | undefined => {
    if (!touched[field]) {
      return submitErrors[field];
    }
    switch (field) {
      case 'fullName':
        return validateFullName(fullName);
      case 'email':
        return validateEmail(email);
      case 'phone':
        return validatePhone(phone);
      case 'password':
        return validatePassword(password);
      case 'confirmPassword':
        return validateConfirmPassword(password, confirmPassword);
      case 'acceptedTerms':
        return acceptedTerms ? undefined : 'Please accept the Terms & Privacy Policy to continue.';
    }
  };

  const handleSubmit = (): void => {
    const result = validateRegistrationForm({
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      acceptedTerms,
    });

    setTouched({
      fullName: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });
    setSubmitErrors(result.errors);

    if (!result.isValid) {
      return;
    }

    setSubmitting(true);
    const cleanedName = fullName.trim();
    const cleanedEmail = sanitizeEmail(email);
    const cleanedPhone = sanitizePhone(phone);

    // Clear sensitive password fields immediately after simulated secure registration.
    setTimeout(() => {
      const regResult = registerAccount({
        fullName: cleanedName,
        email: cleanedEmail,
        phone: cleanedPhone,
        password,
      });
      setPassword('');
      setConfirmPassword('');
      setSubmitting(false);

      if (!regResult.ok) {
        setSubmitErrors({ email: regResult.error });
        return;
      }

      onRegistered(regResult.session);
    }, 650);
  };

  const nameError = getFieldError('fullName');
  const emailError = getFieldError('email');
  const phoneError = getFieldError('phone');
  const passwordError = getFieldError('password');
  const confirmError = getFieldError('confirmPassword');
  const termsError = getFieldError('acceptedTerms');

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
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.75}
            onPress={onContinueGuest}
          >
            <Text style={styles.guestLink}>Skip</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>
          Securely store your digital transit passes, trip receipts, and commute wallet.
        </Text>

        <View style={styles.card}>
          {/* Full Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={fullName}
              onChangeText={(text) => setFullName(sanitizeName(text))}
              onBlur={() => markTouched('fullName')}
              placeholder="e.g. Aarav Nair"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              style={[styles.input, nameError && styles.inputError]}
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={(text) => setEmail(sanitizeEmail(text))}
              onBlur={() => markTouched('email')}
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

          {/* Mobile */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              value={phone}
              onChangeText={(text) => setPhone(sanitizePhone(text))}
              onBlur={() => markTouched('phone')}
              placeholder="+919876543210"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              style={[styles.input, phoneError && styles.inputError]}
            />
            {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.passwordWrap, passwordError && styles.inputError]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                onBlur={() => markTouched('password')}
                placeholder="Create a strong password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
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

            {/* Strength Meter */}
            <View style={styles.strengthRow}>
              {[1, 2, 3, 4].map((level) => (
                <View
                  key={level}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor:
                        strength.score >= level
                          ? STRENGTH_COLORS[strength.score]
                          : colors.border,
                    },
                  ]}
                />
              ))}
              <Text
                style={[
                  styles.strengthLabel,
                  { color: strength.score === 0 ? colors.textMuted : STRENGTH_COLORS[strength.score] },
                ]}
              >
                {strength.label}
              </Text>
            </View>

            <View style={styles.reqRow}>
              <ReqPill label="8+ chars" met={strength.checks.minLength} />
              <ReqPill label="A-Z" met={strength.checks.hasUpper} />
              <ReqPill label="a-z" met={strength.checks.hasLower} />
              <ReqPill label="0-9" met={strength.checks.hasNumber} />
              <ReqPill label="Symbol" met={strength.checks.hasSpecial} />
            </View>

            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
          </View>

          {/* Confirm Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={[styles.passwordWrap, confirmError && styles.inputError]}>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                onBlur={() => markTouched('confirmPassword')}
                placeholder="Re-enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                style={styles.passwordInput}
              />
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                onPress={() => setShowConfirm((prev) => !prev)}
                style={styles.toggleBtn}
              >
                <Text style={styles.toggleText}>{showConfirm ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
            {confirmError ? <Text style={styles.errorText}>{confirmError}</Text> : null}
          </View>

          {/* Terms */}
          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: acceptedTerms }}
            activeOpacity={0.8}
            style={styles.termsRow}
            onPress={() => {
              setAcceptedTerms((prev) => !prev);
              markTouched('acceptedTerms');
            }}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
              {acceptedTerms ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.termsText}>
              I agree to the TransitMint <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text>.
            </Text>
          </TouchableOpacity>
          {termsError ? <Text style={styles.errorText}>{termsError}</Text> : null}

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={submitting}
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>Create Secure Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>Already have an account?</Text>
            <TouchableOpacity accessibilityRole="button" onPress={onGoToLogin}>
              <Text style={styles.switchLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.securityNote}>
          <Text style={styles.securityIcon}>🔒</Text>
          <Text style={styles.securityText}>
            Passwords are never stored in plain text or persisted locally after submission.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ReqPill({ label, met }: { label: string; met: boolean }): React.JSX.Element {
  return (
    <View style={[styles.reqPill, met && styles.reqPillMet]}>
      <Text style={[styles.reqText, met && styles.reqTextMet]}>
        {met ? '✓ ' : ''}
        {label}
      </Text>
    </View>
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
  guestLink: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  title: {
    ...typography.display,
    fontSize: 26,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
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
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: 4,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: radii.pill,
  },
  strengthLabel: {
    ...typography.caption,
    fontWeight: '700',
    minWidth: 56,
    textAlign: 'right',
  },
  reqRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.sm,
  },
  reqPill: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  reqPillMet: {
    backgroundColor: colors.mintSoft,
    borderColor: '#A7F3D0',
  },
  reqText: {
    ...typography.micro,
    color: colors.textMuted,
  },
  reqTextMet: {
    color: colors.primaryDark,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  termsText: {
    flex: 1,
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '700',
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
  submitButtonDisabled: {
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
  },
});
