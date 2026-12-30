import { Platform, Share } from 'react-native';
import { RefrigeratorUnit } from '../data/mockRefrigerators';
import { formatCurrentDate, TemperatureLog } from '../data/mockTemperatureLogs';
import { recordActivity } from './activityLogger';

export interface PdfReportOptions {
  title: string;
  includeNotes: boolean;
  includeSummary: boolean;
  unsafeOnly: boolean;
}

export interface GeneratedPdfReport {
  filename: string;
  html: string;
  plainSummary: string;
  rowCount: number;
  safePct: number;
  avgTempC: number | null;
}

export function buildPdfReportPayload(
  logs: TemperatureLog[],
  units: RefrigeratorUnit[],
  options: PdfReportOptions
): GeneratedPdfReport {
  const rows = options.unsafeOnly
    ? logs.filter((l) => l.status === 'Warning' || l.status === 'Critical')
    : logs;

  const dateStamp = formatCurrentDate();
  const filename = `TransitMint-Temp-Report-${dateStamp}.pdf`;
  const safeCount = rows.filter((l) => l.status === 'Normal').length;
  const safePct = rows.length > 0 ? Math.round((safeCount / rows.length) * 100) : 100;
  const avgTempC =
    rows.length > 0
      ? Number((rows.reduce((sum, r) => sum + r.temperatureC, 0) / rows.length).toFixed(1))
      : null;

  const tableRowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td>${r.recordedDate} ${r.recordedTime}</td>
        <td>${r.unitName}</td>
        <td style="font-weight:700;">${r.temperatureC.toFixed(1)}°C</td>
        <td>${r.status}</td>
        ${options.includeNotes ? `<td>${r.notes}</td>` : ''}
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${options.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; color: #0F172A; padding: 24px; }
    h1 { color: #064E3B; margin: 0 0 4px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 16px; }
    .summary { display: flex; gap: 16px; margin-bottom: 20px; }
    .box { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 10px 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #E2E8F0; padding: 8px; text-align: left; }
    th { background: #064E3B; color: #FFFFFF; }
  </style>
</head>
<body>
  <h1>${options.title}</h1>
  <div class="meta">Generated on ${dateStamp} • Active units: ${units.length} • Records: ${rows.length}</div>
  ${
    options.includeSummary
      ? `<div class="summary">
          <div class="box"><strong>Compliance:</strong> ${safePct}% safe</div>
          <div class="box"><strong>Average Temp:</strong> ${avgTempC !== null ? `${avgTempC}°C` : '—'}</div>
          <div class="box"><strong>Flagged:</strong> ${rows.length - safeCount}</div>
        </div>`
      : ''
  }
  <table>
    <thead>
      <tr>
        <th>Date & Time</th>
        <th>Refrigerator</th>
        <th>Temp</th>
        <th>Status</th>
        ${options.includeNotes ? '<th>Notes</th>' : ''}
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
  </table>
</body>
</html>`;

  const plainLines = [
    options.title,
    `File: ${filename}`,
    `Generated: ${dateStamp} | Records: ${rows.length} | Safe: ${safePct}%${
      avgTempC !== null ? ` | Avg: ${avgTempC}°C` : ''
    }`,
    '',
    ...rows.slice(0, 15).map(
      (r) =>
        `• ${r.recordedDate} ${r.recordedTime} | ${r.unitName}: ${r.temperatureC.toFixed(1)}°C [${r.status}]${
          options.includeNotes ? ` — ${r.notes}` : ''
        }`
    ),
  ];

  return {
    filename,
    html,
    plainSummary: plainLines.join('\n'),
    rowCount: rows.length,
    safePct,
    avgTempC,
  };
}

// Plug in `expo-print` (`Print.printToFileAsync({ html })`) + `expo-sharing` for binary PDF files on Android/iOS.
export async function exportAndSharePdfReport(
  report: GeneratedPdfReport
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await Share.share({
      title: report.filename,
      message: report.plainSummary,
    });

    recordActivity({
      category: 'system',
      action: 'PDF Report Generated',
      details: `Exported ${report.filename} (${report.rowCount} readings, ${report.safePct}% safe, ${Platform.OS}).`,
    });

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to share report.',
    };
  }
}
