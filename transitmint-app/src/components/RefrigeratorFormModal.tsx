import React, { useEffect, useState } from 'react';
import {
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
import { RefrigeratorUnit, UnitStatus } from '../data/mockRefrigerators';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface RefrigeratorFormModalProps {
  visible: boolean;
  initialUnit?: RefrigeratorUnit | null;
  onClose: () => void;
  onSave: (unit: RefrigeratorUnit) => void;
}

export function computeUnitStatus(
  currentTempC: number,
  minSafeC: number,
  maxSafeC: number,
  doorStatus: 'Closed' | 'Open'
): UnitStatus {
  if (currentTempC > maxSafeC + 1 || currentTempC < minSafeC - 1 || (doorStatus === 'Open' && currentTempC > maxSafeC)) {
    return 'Critical';
  }
  if (currentTempC > maxSafeC || currentTempC < minSafeC || doorStatus === 'Open') {
    return 'Warning';
  }
  return 'Normal';
}

export function RefrigeratorFormModal({
  visible,
  initialUnit,
  onClose,
  onSave,
}: RefrigeratorFormModalProps): React.JSX.Element {
  const isEditing = Boolean(initialUnit);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [currentTemp, setCurrentTemp] = useState('3.5');
  const [targetTemp, setTargetTemp] = useState('3.0');
  const [minSafe, setMinSafe] = useState('1.0');
  const [maxSafe, setMaxSafe] = useState('5.0');
  const [humidity, setHumidity] = useState('60');
  const [doorStatus, setDoorStatus] = useState<'Closed' | 'Open'>('Closed');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!visible) return;
    setError(undefined);
    if (initialUnit) {
      setName(initialUnit.name);
      setLocation(initialUnit.location);
      setCurrentTemp(String(initialUnit.currentTempC));
      setTargetTemp(String(initialUnit.targetTempC));
      setMinSafe(String(initialUnit.minSafeC));
      setMaxSafe(String(initialUnit.maxSafeC));
      setHumidity(String(initialUnit.humidityPct));
      setDoorStatus(initialUnit.doorStatus);
    } else {
      setName('');
      setLocation('');
      setCurrentTemp('3.5');
      setTargetTemp('3.0');
      setMinSafe('1.0');
      setMaxSafe('5.0');
      setHumidity('60');
      setDoorStatus('Closed');
    }
  }, [initialUnit, visible]);

  const handleSave = (): void => {
    const trimmedName = name.trim();
    const trimmedLocation = location.trim();
    if (!trimmedName || !trimmedLocation) {
      setError('Unit name and location are required.');
      return;
    }

    const cur = Number(currentTemp);
    const tgt = Number(targetTemp);
    const min = Number(minSafe);
    const max = Number(maxSafe);
    const hum = Number(humidity);

    if ([cur, tgt, min, max, hum].some((n) => Number.isNaN(n))) {
      setError('All temperature and humidity fields must be valid numbers.');
      return;
    }
    if (min >= max) {
      setError('Min safe temperature must be lower than max safe temperature.');
      return;
    }
    if (hum < 0 || hum > 100) {
      setError('Humidity must be between 0 and 100%.');
      return;
    }

    const status = computeUnitStatus(cur, min, max, doorStatus);
    const nextHistory = initialUnit
      ? [...initialUnit.recentTempsC.slice(-5), cur]
      : [cur, cur, cur];

    onSave({
      id: initialUnit?.id ?? `ref-${Date.now()}`,
      name: trimmedName,
      location: trimmedLocation,
      currentTempC: cur,
      targetTempC: tgt,
      minSafeC: min,
      maxSafeC: max,
      humidityPct: Math.round(hum),
      doorStatus,
      status,
      lastUpdated: 'Just now',
      recentTempsC: nextHistory,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.title}>
              {isEditing ? 'Edit Refrigerator' : 'Add Refrigerator'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelLink}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Unit Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Cold Room B2"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Location</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Warehouse • Floor 2"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Current (°C)</Text>
                <TextInput
                  value={currentTemp}
                  onChangeText={setCurrentTemp}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Target (°C)</Text>
                <TextInput
                  value={targetTemp}
                  onChangeText={setTargetTemp}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Min Safe (°C)</Text>
                <TextInput
                  value={minSafe}
                  onChangeText={setMinSafe}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Max Safe (°C)</Text>
                <TextInput
                  value={maxSafe}
                  onChangeText={setMaxSafe}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Humidity (%)</Text>
            <TextInput
              value={humidity}
              onChangeText={setHumidity}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style={styles.label}>Door Status</Text>
            <View style={styles.doorRow}>
              {(['Closed', 'Open'] as const).map((status) => {
                const active = doorStatus === status;
                return (
                  <TouchableOpacity
                    key={status}
                    activeOpacity={0.8}
                    style={[styles.doorOption, active && styles.doorOptionActive]}
                    onPress={() => setDoorStatus(status)}
                  >
                    <Text style={[styles.doorOptionText, active && styles.doorOptionTextActive]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              style={styles.saveBtn}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>
                {isEditing ? 'Save Changes' : 'Add Refrigerator'}
              </Text>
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
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  cancelLink: {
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
  row: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  col: {
    flex: 1,
  },
  doorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  doorOption: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  doorOptionActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  doorOptionText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  doorOptionTextActive: {
    color: '#FFFFFF',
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
