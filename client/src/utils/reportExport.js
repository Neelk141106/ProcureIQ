/**
 * Safe CSV and JSON export utilities for live MongoDB-backed ProcureIQ reports.
 * Guards CSV cells against formula injection (=, +, -, @, tab, CR) when opened
 * in spreadsheet applications.
 */

export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value).replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildReportsCsv(rows = []) {
  const headers = [
    'Report ID',
    'Title',
    'Details',
    'Category',
    'Document Type',
    'Status',
    'Date',
    'Contract ID',
  ];

  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.id,
        row.title,
        row.subtitle,
        row.typeLabel,
        row.documentType || '',
        row.status,
        row.createdAt || '',
        row.contractId || '',
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}

export function buildReportsJson(rows = [], metadata = {}) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: 'ProcureIQ Live MongoDB Records',
      metadata,
      recordCount: rows.length,
      records: rows.map((row) => ({
        id: row.id,
        title: row.title,
        details: row.subtitle,
        category: row.typeLabel,
        documentType: row.documentType || null,
        status: row.status,
        date: row.createdAt || null,
        contractId: row.contractId || null,
      })),
    },
    null,
    2
  );
}

function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadReportsCsv(rows, filename = 'procureiq-reports.csv') {
  const csv = buildReportsCsv(rows);
  triggerFileDownload(csv, filename, 'text/csv;charset=utf-8;');
}

export function downloadReportsJson(
  rows,
  metadata = {},
  filename = 'procureiq-reports.json'
) {
  const json = buildReportsJson(rows, metadata);
  triggerFileDownload(json, filename, 'application/json;charset=utf-8;');
}
