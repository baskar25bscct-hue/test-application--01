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
import { INITIAL_REFRIGERATORS } from '../data/mockRefrigerators';
import { TemperatureLog } from '../data/mockTemperatureLogs';
import {
  buildPdfReportPayload,
  exportAndSharePdfReport,
} from '../services/pdfReportService';
import { colors, radii, shadow, spacing, typography } from '../theme/tokens';

interface PdfReportModalProps {
  visible: boolean;
  logs: TemperatureLog[];
  onClose: () => void;
}

export function PdfReportModal({
  visible,
  logs,
  onClose,
}: PdfReportModalProps): React.JSX.Element {
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeSummary, setIncludeSummary] = useState(true);
  const [unsafeOnly, setUnsafeOnly] = useState(false);
  const [exporting, setExporting] = useState(false);

  const report = useMemo(
    () =>
      buildPdfReportPayload(logs, INITIAL_REFRIGERATORS, {
        title: 'Cold-Chain Temperature Report',
        includeNotes,
        includeSummary,
        unsafeOnly,
      }),
    [includeNotes, includeSummary, logs, unsafeOnly]
  );

  const handleExport = async (): Promise<void> => {
    setExporting(true);
    const result = await exportAndSharePdfReport(report);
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
          <Text style={styles.eyebrow}>PDF REPORT GENERATOR</Text>
          <Text style={styles.title}>Download Report</Text>
          <Text style={styles.filename}>{report.filename}</Text>

          <View style={styles.previewBox}>
            <PreviewStat label="Readings" value={String(report.rowCount)} />
            <PreviewStat label="Safe Zone" value={`${report.safePct}%`} />
            <PreviewStat
              label="Avg Temp"
              value={report.avgTempC !== null ? `${report.avgTempC}°C` : '—'}
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Include notes column</Text>
            <Switch value={includeNotes} onValueChange={setIncludeNotes} />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Include summary KPI header</Text>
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
              {exporting ? 'Preparing...' : 'Generate & Share PDF'}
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

function PreviewStat({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={styles.statCol}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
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
    color: colors.primaryDark,
  },
  statLabel: {
    ...typography.micro,
    color: colors.primary,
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
    backgroundColor: colors.primaryDark,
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
