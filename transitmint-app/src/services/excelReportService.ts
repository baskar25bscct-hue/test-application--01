import { Platform, Share } from 'react-native';
import { formatCurrentDate, TemperatureLog } from '../data/mockTemperatureLogs';
import { recordActivity } from './activityLogger';

export interface ExcelReportOptions {
  includeNotes: boolean;
  includeSummary: boolean;
  unsafeOnly: boolean;
}

export interface GeneratedExcelReport {
  filename: string;
  csvContent: string;
  rowCount: number;
  safePct: number;
  avgTempC: number | null;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safeStr =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safeStr)) {
    return `"${safeStr.replace(/"/g, '""')}"`;
  }
  return safeStr;
}

export function buildExcelCsvReport(
  logs: TemperatureLog[],
  options: ExcelReportOptions
): GeneratedExcelReport {
  const rows = options.unsafeOnly
    ? logs.filter((l) => l.status === 'Warning' || l.status === 'Critical')
    : logs;

  const dateStamp = formatCurrentDate();
  const filename = `TransitMint-Temp-Records-${dateStamp}.csv`;

  const headers = [
    'Date',
    'Time',
    'Unit ID',
    'Refrigerator Name',
    'Temperature (°C)',
    'Status',
    ...(options.includeNotes ? ['Notes'] : []),
  ];

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const r of rows) {
    const cells: (string | number)[] = [
      r.recordedDate,
      r.recordedTime,
      r.unitId,
      r.unitName,
      r.temperatureC.toFixed(1),
      r.status,
      ...(options.includeNotes ? [r.notes] : []),
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  const safeCount = rows.filter((r) => r.status === 'Normal').length;
  const safePct = rows.length > 0 ? Math.round((safeCount / rows.length) * 100) : 100;
  const avgTempC =
    rows.length > 0
      ? Number((rows.reduce((sum, r) => sum + r.temperatureC, 0) / rows.length).toFixed(1))
      : null;

  if (options.includeSummary && rows.length > 0) {
    lines.push('');
    lines.push(
      ['Summary', `Readings: ${rows.length}`, '', `Safe: ${safePct}%`, avgTempC !== null ? `Avg: ${avgTempC}` : '', '']
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // UTF-8 BOM ensures Microsoft Excel renders °C and unicode cleanly.
  const csvContent = `\uFEFF${lines.join('\r\n')}`;

  return {
    filename,
    csvContent,
    rowCount: rows.length,
    safePct,
    avgTempC,
  };
}

// Plug in `expo-file-system` + `expo-sharing` to save a native `.csv`/`.xlsx` file directly to Downloads.
export async function exportAndShareExcelReport(
  report: GeneratedExcelReport
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await Share.share({
      title: report.filename,
      message: report.csvContent,
    });

    recordActivity({
      category: 'system',
      action: 'Excel Report Exported',
      details: `Exported ${report.filename} (${report.rowCount} rows, ${report.safePct}% safe, ${Platform.OS}).`,
    });

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to export Excel report.',
    };
  }
}
