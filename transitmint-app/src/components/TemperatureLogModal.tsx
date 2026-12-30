import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RefrigeratorUnit } from '../data/mockRefrigerators';
import {
  formatCurrentDate,
  formatCurrentTime,
  TemperatureLog,
} from '../data/mockTemperatureLogs';
import {
  classifyTemperature,
  DEFAULT_SAFETY_RULES,
  FoodSafetyRule,
  inferRuleForUnit,
} from '../utils/safetyRules';
import { UnsafeTempWarningBanner } from './UnsafeTempWarningBanner';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface TemperatureLogModalProps {
  visible: boolean;
  units: RefrigeratorUnit[];
  rules?: FoodSafetyRule[];
  onClose: () => void;
  onSave: (log: TemperatureLog) => void;
}

export function TemperatureLogModal({
  visible,
  units,
  rules = DEFAULT_SAFETY_RULES,
  onClose,
  onSave,
}: TemperatureLogModalProps): React.JSX.Element {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(units[0]?.id ?? '');
  const [temperature, setTemperature] = useState('3.5');
  const [date, setDate] = useState(formatCurrentDate());
  const [time, setTime] = useState(formatCurrentTime());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!visible) return;
    setError(undefined);
    const defaultUnit = units[0];
    setSelectedUnitId(defaultUnit?.id ?? '');
    setTemperature(defaultUnit ? String(defaultUnit.currentTempC) : '3.5');
    setDate(formatCurrentDate());
    setTime(formatCurrentTime());
    setNotes('');
  }, [units, visible]);

  const selectedUnit = units.find((u) => u.id === selectedUnitId);

  const liveClassification = useMemo(() => {
    if (!selectedUnit || temperature.trim() === '') return null;
    const tempVal = Number(temperature);
    if (Number.isNaN(tempVal)) return null;
    return classifyTemperature(tempVal, inferRuleForUnit(selectedUnit.name, rules));
  }, [rules, selectedUnit, temperature]);

  const commitSave = (tempVal: number): void => {
    if (!selectedUnit) return;
    const safetyRule = inferRuleForUnit(selectedUnit.name, rules);
    const classification = classifyTemperature(tempVal, safetyRule);

    onSave({
      id: `log-${Date.now()}`,
      unitId: selectedUnit.id,
      unitName: selectedUnit.name,
      temperatureC: tempVal,
      recordedDate: date.trim(),
      recordedTime: time.trim(),
      notes: notes.trim() || `${classification.zoneLabel} (${classification.ruleLabel}).`,
      status: classification.status,
      createdAt: Date.now(),
    });
    onClose();
  };

  const handleSave = (): void => {
    if (!selectedUnit) {
      setError('Please select a refrigerator unit.');
      return;
    }

    const tempVal = Number(temperature);
    if (temperature.trim() === '' || Number.isNaN(tempVal)) {
      setError('Enter a valid numeric temperature (°C).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      setError('Enter date in YYYY-MM-DD format.');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(time.trim())) {
      setError('Enter time in HH:MM (24-hour) format.');
      return;
    }

    const classification = classifyTemperature(
      tempVal,
      inferRuleForUnit(selectedUnit.name, rules)
    );

    if (classification.status === 'Critical') {
      Alert.alert(
        'Unsafe Temperature Detected',
        `${tempVal.toFixed(1)}°C is in the ${classification.zoneLabel}. ${classification.reason}\n\nSave this reading and flag for immediate action?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Save & Flag',
            style: 'destructive',
            onPress: () => commitSave(tempVal),
          },
        ]
      );
      return;
    }

    commitSave(tempVal);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Log Temperature</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Select Refrigerator</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.unitChips}
            >
              {units.map((unit) => {
                const active = unit.id === selectedUnitId;
                return (
                  <TouchableOpacity
                    key={unit.id}
                    activeOpacity={0.8}
                    style={[styles.unitChip, active && styles.unitChipActive]}
                    onPress={() => {
                      setSelectedUnitId(unit.id);
                      setTemperature(String(unit.currentTempC));
                    }}
                  >
                    <Text style={[styles.unitChipText, active && styles.unitChipTextActive]}>
                      {unit.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedUnit ? (
              <Text style={styles.rangeHint}>
                Safe range: {selectedUnit.minSafeC}°C to {selectedUnit.maxSafeC}°C
              </Text>
            ) : null}

            <Text style={styles.label}>Recorded Temperature (°C)</Text>
            <TextInput
              value={temperature}
              onChangeText={setTemperature}
              placeholder="e.g. 3.4"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />

            {liveClassification && liveClassification.status !== 'Normal' ? (
              <UnsafeTempWarningBanner
                status={liveClassification.status}
                title={
                  liveClassification.status === 'Critical'
                    ? `Unsafe: ${liveClassification.zoneLabel}`
                    : `Warning: ${liveClassification.zoneLabel}`
                }
                reason={liveClassification.reason}
              />
            ) : null}

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  placeholder="2026-12-30"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Time (HH:MM)</Text>
                <TextInput
                  value={time}
                  onChangeText={setTime}
                  placeholder="11:20"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add observations (e.g. door seal checked, after restocking)"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[styles.input, styles.notesInput]}
            />

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              style={styles.saveBtn}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>Save Temperature Log</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    ...shadow.hero,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  cancelText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  errorBanner: {
    backgroundColor: colors.dangerTint,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: spacing.xs,
  },
  unitChips: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  unitChip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    borderRadius: radii.pill,
  },
  unitChipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  unitChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  unitChipTextActive: {
    color: '#FFFFFF',
  },
  rangeHint: {
    ...typography.caption,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  notesInput: {
    minHeight: 84,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  col: {
    flex: 1,
  },
  saveBtn: {
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadow.hero,
  },
  saveBtnText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
});
