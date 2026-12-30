import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { recordActivity } from '../services/activityLogger';
import { hasPermission, UserRole } from '../utils/permissions';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';
import {
  classifyTemperature,
  DEFAULT_SAFETY_RULES,
  FoodSafetyRule,
  SafetyCategory,
} from '../utils/safetyRules';

interface SafetyRulesScreenProps {
  role?: UserRole;
  rules?: FoodSafetyRule[];
  onRulesChange?: React.Dispatch<React.SetStateAction<FoodSafetyRule[]>>;
}

export function SafetyRulesScreen({
  role = 'user',
  rules: controlledRules,
  onRulesChange,
}: SafetyRulesScreenProps): React.JSX.Element {
  const canEditRules = hasPermission(role, 'edit_safety_rules');
  const [localRules, setLocalRules] = useState<FoodSafetyRule[]>(DEFAULT_SAFETY_RULES);
  const rules = controlledRules ?? localRules;
  const setRules = onRulesChange ?? setLocalRules;
  const [testRuleId, setTestRuleId] = useState<SafetyCategory>('chilled');
  const [testTempInput, setTestTempInput] = useState('4.8');

  const updateRuleField = (
    id: SafetyCategory,
    field: 'safeMinC' | 'safeMaxC' | 'warningMarginC',
    raw: string
  ): void => {
    const parsed = Number(raw.trim());
    if (raw.trim() === '' || Number.isNaN(parsed)) {
      Alert.alert('Invalid value', 'Please enter a valid numeric threshold (°C).');
      return;
    }

    const current = rules.find((r) => r.id === id);
    if (!current) return;

    const nextMin = field === 'safeMinC' ? parsed : current.safeMinC;
    const nextMax = field === 'safeMaxC' ? parsed : current.safeMaxC;
    if (nextMin >= nextMax) {
      Alert.alert('Invalid range', 'Min safe temperature must be lower than Max safe temperature.');
      return;
    }
    if (field === 'warningMarginC' && parsed < 0) {
      Alert.alert('Invalid margin', 'Warning margin cannot be negative.');
      return;
    }

    setRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, [field]: parsed } : rule))
    );
    recordActivity({
      category: 'safety',
      action: 'Safety Rule Updated',
      details: `Set ${id}.${field} = ${parsed}°C.`,
    });
  };

  const selectedTestRule =
    rules.find((r) => r.id === testRuleId) ?? rules[0];

  const testResult = useMemo(() => {
    const parsed = Number(testTempInput);
    if (testTempInput.trim() === '' || Number.isNaN(parsed)) return null;
    return classifyTemperature(parsed, selectedTestRule);
  }, [selectedTestRule, testTempInput]);

  const badgeColors =
    testResult?.status === 'Critical'
      ? { bg: colors.dangerTint, fg: colors.danger }
      : testResult?.status === 'Warning'
      ? { bg: colors.accentAmberTint, fg: colors.warning }
      : { bg: colors.mintSoft, fg: colors.success };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FOOD SAFETY ENGINE</Text>
            <Text style={styles.title}>Classification Rules</Text>
          </View>
          {canEditRules ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.resetBtn}
              onPress={() => setRules(DEFAULT_SAFETY_RULES)}
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.readOnlyTag}>Read-only</Text>
          )}
        </View>

        {/* Live Tester Card */}
        <View style={styles.testerCard}>
          <Text style={styles.testerTitle}>Test a Reading</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.ruleChips}
          >
            {rules.map((r) => {
              const active = r.id === testRuleId;
              return (
                <TouchableOpacity
                  key={r.id}
                  activeOpacity={0.8}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setTestRuleId(r.id)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {r.label.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.testerInputRow}>
            <Text style={styles.testerInputLabel}>Temp (°C)</Text>
            <TextInput
              value={testTempInput}
              onChangeText={setTestTempInput}
              keyboardType="numbers-and-punctuation"
              style={styles.testerInput}
            />
          </View>

          {testResult ? (
            <View style={[styles.resultBox, { backgroundColor: badgeColors.bg }]}>
              <Text style={[styles.resultStatus, { color: badgeColors.fg }]}>
                {testResult.status.toUpperCase()} • {testResult.zoneLabel}
              </Text>
              <Text style={styles.resultReason}>{testResult.reason}</Text>
            </View>
          ) : (
            <Text style={styles.invalidHint}>Enter a valid numeric temperature.</Text>
          )}
        </View>

        {/* Editable Rules */}
        <Text style={styles.sectionTitle}>Configurable Thresholds</Text>
        <View style={styles.rulesList}>
          {rules.map((rule) => (
            <View key={rule.id} style={styles.ruleCard}>
              <Text style={styles.ruleName}>{rule.label}</Text>
              <Text style={styles.ruleDesc}>{rule.description}</Text>

              <View style={styles.inputsRow}>
                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>Min (°C)</Text>
                  <TextInput
                    defaultValue={String(rule.safeMinC)}
                    key={`${rule.id}-min-${rule.safeMinC}`}
                    editable={canEditRules}
                    keyboardType="numbers-and-punctuation"
                    onEndEditing={(e) =>
                      updateRuleField(rule.id, 'safeMinC', e.nativeEvent.text)
                    }
                    style={[styles.numInput, !canEditRules && styles.numInputDisabled]}
                  />
                </View>

                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>Max (°C)</Text>
                  <TextInput
                    defaultValue={String(rule.safeMaxC)}
                    key={`${rule.id}-max-${rule.safeMaxC}`}
                    editable={canEditRules}
                    keyboardType="numbers-and-punctuation"
                    onEndEditing={(e) =>
                      updateRuleField(rule.id, 'safeMaxC', e.nativeEvent.text)
                    }
                    style={[styles.numInput, !canEditRules && styles.numInputDisabled]}
                  />
                </View>

                <View style={styles.inputCol}>
                  <Text style={styles.inputLabel}>Warn ±(°C)</Text>
                  <TextInput
                    defaultValue={String(rule.warningMarginC)}
                    key={`${rule.id}-warn-${rule.warningMarginC}`}
                    editable={canEditRules}
                    keyboardType="numbers-and-punctuation"
                    onEndEditing={(e) =>
                      updateRuleField(rule.id, 'warningMarginC', e.nativeEvent.text)
                    }
                    style={[styles.numInput, !canEditRules && styles.numInputDisabled]}
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  resetBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  resetText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  testerCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  testerTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  ruleChips: {
    gap: spacing.xs + 2,
    marginBottom: spacing.sm + 2,
  },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  chipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  testerInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  testerInputLabel: {
    ...typography.subhead,
    color: colors.textPrimary,
  },
  testerInput: {
    width: 110,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    ...typography.subhead,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  resultBox: {
    borderRadius: radii.lg,
    padding: spacing.sm + 4,
  },
  resultStatus: {
    ...typography.micro,
    fontWeight: '800',
    marginBottom: 2,
  },
  resultReason: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  invalidHint: {
    ...typography.caption,
    color: colors.danger,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.sm + 2,
  },
  rulesList: {
    gap: spacing.sm + 4,
  },
  ruleCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  ruleName: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  ruleDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm + 4,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  inputCol: {
    flex: 1,
  },
  inputLabel: {
    ...typography.micro,
    color: colors.textMuted,
    marginBottom: 4,
  },
  numInput: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 4,
    ...typography.subhead,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  numInputDisabled: {
    opacity: 0.6,
  },
  readOnlyTag: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '700',
  },
});
