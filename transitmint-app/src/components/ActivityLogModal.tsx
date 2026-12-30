import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ActivityCategory,
  ActivityRecord,
  getActivities,
  subscribeActivities,
} from '../services/activityLogger';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface ActivityLogModalProps {
  visible: boolean;
  onClose: () => void;
}

type CategoryFilter = 'all' | ActivityCategory;

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'auth', label: 'Auth' },
  { key: 'refrigerator', label: 'Units' },
  { key: 'temperature', label: 'Temp' },
  { key: 'alert', label: 'Alerts' },
  { key: 'safety', label: 'Rules' },
  { key: 'system', label: 'System' },
];

export function ActivityLogModal({
  visible,
  onClose,
}: ActivityLogModalProps): React.JSX.Element {
  const [items, setItems] = useState<ActivityRecord[]>(getActivities());
  const [filter, setFilter] = useState<CategoryFilter>('all');

  useEffect(() => {
    setItems(getActivities());
    return subscribeActivities(setItems);
  }, [visible]);

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((i) => i.category === filter)),
    [filter, items]
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismiss} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>AUDIT LOG</Text>
              <Text style={styles.title}>Activity & System Changes</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeLink}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {CATEGORIES.map((c) => {
              const active = filter === c.key;
              return (
                <TouchableOpacity
                  key={c.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setFilter(c.key)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {filtered.length === 0 ? (
              <Text style={styles.empty}>No activity recorded for this category.</Text>
            ) : (
              filtered.map((item) => (
                <View key={item.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <Text style={styles.categoryBadge}>{item.category.toUpperCase()}</Text>
                    <Text style={styles.time}>{item.timestamp}</Text>
                  </View>
                  <Text style={styles.action}>{item.action}</Text>
                  <Text style={styles.details}>{item.details}</Text>
                  <Text style={styles.actor}>By: {item.actor}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  dismiss: {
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
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 2,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  closeLink: {
    ...typography.subhead,
    color: colors.primary,
  },
  chips: {
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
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
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryBadge: {
    ...typography.micro,
    color: colors.primaryDark,
  },
  time: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textMuted,
  },
  action: {
    ...typography.subhead,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  details: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  actor: {
    ...typography.micro,
    color: colors.textMuted,
    marginTop: 4,
  },
  empty: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
