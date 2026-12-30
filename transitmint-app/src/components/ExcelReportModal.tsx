import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { TemperatureLog } from '../data/mockTemperatureLogs';
import {
  buildExcelCsvReport,
  exportAndShareExcelReport,
} from '../services/excelReportService';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface ExcelReportModalProps {
  visible: boolean;
  logs: TemperatureLog[];
  onClose: () => void;
}

export function ExcelReportModal({
  visible,
  logs,
  onClose,
}: ExcelReportModalProps): React.JSX.Element {
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeSummary, setIncludeSummary] = useState(true);
  const [unsafeOnly, setUnsafeOnly] = useState(false);
  const [exporting, setExporting] = useState(false);

  const report = useMemo(
    () =>
      buildExcelCsvReport(logs, {
        includeNotes,
        includeSummary,
        unsafeOnly,
      }),
    [includeNotes, includeSummary, logs, unsafeOnly]
  );

  const handleExport = async (): Promise<void> => {
    setExporting(true);
    const result = await exportAndShareExcelReport(report);
    setExporting(false);

    if (!result.ok) {
      Alert.alert('Export failed', result.error);
      return;
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.eyebrow}>EXCEL SPREADSHEET EXPORT</Text>
          <Text style={styles.title}>Export Records</Text>
          <Text style={styles.filename}>{report.filename}</Text>

          <View style={styles.previewBox}>
            <View style={styles.statCol}>
              <Text style={styles.statValue}>{report.rowCount}</Text>
              <Text style={styles.statLabel}>Rows</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={styles.statValue}>{report.safePct}%</Text>
              <Text style={styles.statLabel}>Safe</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={styles.statValue}>CSV</Text>
              <Text style={styles.statLabel}>Excel UTF-8</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Include notes column</Text>
            <Switch value={includeNotes} onValueChange={setIncludeNotes} />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Include summary row</Text>
            <Switch value={includeSummary} onValueChange={setIncludeSummary} />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Unsafe readings only</Text>
            <Switch value={unsafeOnly} onValueChange={setUnsafeOnly} />
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            disabled={exporting || report.rowCount === 0}
            activeOpacity={0.85}
            style={[
              styles.exportBtn,
              (exporting || report.rowCount === 0) && styles.exportBtnDisabled,
            ]}
            onPress={handleExport}
          >
            <Text style={styles.exportText}>
              {exporting ? 'Exporting...' : 'Export for Excel'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.75} style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 370,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    ...shadow.hero,
  },
  eyebrow: {
    ...typography.micro,
    color: colors.primary,
    marginBottom: 4,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  filename: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  previewBox: {
    flexDirection: 'row',
    backgroundColor: colors.accentBlueTint,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: radii.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.heading,
    color: colors.accentBlue,
  },
  statLabel: {
    ...typography.micro,
    color: colors.textSecondary,
    marginTop: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  toggleLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  exportBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentBlue,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    alignItems: 'center',
    ...shadow.hero,
  },
  exportBtnDisabled: {
    opacity: 0.55,
  },
  exportText: {
    ...typography.subhead,
    color: '#FFFFFF',
  },
  cancelBtn: {
    marginTop: spacing.sm + 2,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  cancelText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
});
