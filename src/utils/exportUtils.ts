import type { CurrencyCode, LeaderRecord } from '../types';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rateFromUSD: number; label: string }> = {
  USD: { symbol: '$', rateFromUSD: 1, label: 'USD — US Dollar' },
  RWF: { symbol: 'RWF ', rateFromUSD: 1380, label: 'RWF — Rwandan Franc' },
  EUR: { symbol: '€', rateFromUSD: 0.92, label: 'EUR — Euro' },
  KES: { symbol: 'KES ', rateFromUSD: 129, label: 'KES — Kenyan Shilling' },
  GHS: { symbol: 'GHS ', rateFromUSD: 15.2, label: 'GHS — Ghanaian Cedi' },
  ZAR: { symbol: 'R', rateFromUSD: 18.1, label: 'ZAR — South African Rand' },
  GBP: { symbol: '£', rateFromUSD: 0.79, label: 'GBP — British Pound' },
};

export function formatCurrency(amountUSD: number, currency: CurrencyCode, compact = true): string {
  const { symbol, rateFromUSD } = CURRENCY_RATES[currency];
  const converted = amountUSD * rateFromUSD;
  if (compact) {
    if (converted >= 1_000_000_000_000) {
      return `${symbol}${(converted / 1_000_000_000_000).toFixed(2)}T`;
    }
    if (converted >= 1_000_000_000) {
      return `${symbol}${(converted / 1_000_000_000).toFixed(2)}B`;
    }
    if (converted >= 1_000_000) {
      return `${symbol}${(converted / 1_000_000).toFixed(1)}M`;
    }
    if (converted >= 1_000) {
      return `${symbol}${(converted / 1_000).toFixed(0)}K`;
    }
  }
  return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export function generateReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomBytes = new Uint32Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
    for (let i = 0; i < 6; i++) {
      suffix += chars[randomBytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `GGLRR-2026-${suffix}`;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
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

export function exportToCSV(headers: string[], rows: (string | number | null | undefined)[][], filename: string): void {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM for clean Excel opening
  downloadFile('\uFEFF' + csvLines.join('\r\n'), filename, 'text/csv;charset=utf-8;');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportToWordDoc(title: string, subtitle: string, sections: { heading: string; body: string }[], filename: string): void {
  const bodyHtml = sections
    .map(
      (s) =>
        `<h2 style="color:#1E3A5F;font-family:Georgia,serif;border-bottom:1px solid #DDE3EA;padding-bottom:4px;margin-top:20px;">${escapeHtml(s.heading)}</h2>` +
        `<p style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.6;color:#1F2937;white-space:pre-line;">${escapeHtml(s.body)}</p>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
</head>
<body style="font-family:Arial,sans-serif;margin:40px;color:#101828;">
  <div style="border-bottom:2px solid #1E3A5F;padding-bottom:12px;margin-bottom:24px;">
    <p style="margin:0;font-size:9pt;letter-spacing:1.5px;color:#475569;text-transform:uppercase;">Global Government Leaders Responsibility Report (GGLRR)</p>
    <h1 style="margin:6px 0 4px 0;font-family:Georgia,serif;font-size:20pt;color:#101828;">${escapeHtml(title)}</h1>
    <p style="margin:0;font-size:10pt;color:#667085;">${escapeHtml(subtitle)} | Generated ${escapeHtml(new Date().toISOString().slice(0, 10))}</p>
  </div>
  ${bodyHtml}
  <div style="margin-top:32px;padding-top:12px;border-top:1px solid #DDE3EA;font-size:9pt;color:#667085;">
    <p><strong>Institutional Notice:</strong> GGLRR is an independent public accountability platform headquartered in Rwanda (Founder: Nayituriki Emmanuel). This document distinguishes verified findings from analytical indicators, self-reported figures, and incomplete data. It does not constitute a judicial or prosecutorial ruling.</p>
  </div>
</body>
</html>`;

  downloadFile(html, filename, 'application/msword;charset=utf-8;');
}

export function exportToExcelXML(sheetName: string, headers: string[], rows: (string | number | null | undefined)[][], filename: string): void {
  const xmlEscape = (v: unknown) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const headerXml = `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${xmlEscape(h)}</Data></Cell>`).join('')}</Row>`;
  const rowsXml = rows
    .map(
      (r) =>
        `<Row>${r
          .map((cell) => {
            const isNum = typeof cell === 'number' && Number.isFinite(cell);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${xmlEscape(cell)}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${xmlEscape(sheetName.slice(0, 31))}">
  <Table>
   ${headerXml}
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  downloadFile(xml, filename, 'application/vnd.ms-excel;charset=utf-8;');
}

export function exportLeaderDossier(leader: LeaderRecord, format: 'word' | 'csv' | 'json'): void {
  const slug = leader.id.replace(/[^a-zA-Z0-9_-]/g, '_');
  if (format === 'json') {
    downloadFile(JSON.stringify(leader, null, 2), `GGLRR_Dossier_${slug}.json`, 'application/json;charset=utf-8;');
    return;
  }
  if (format === 'csv') {
    exportToCSV(
      ['Field', 'Value'],
      [
        ['Office Title', leader.officeTitle],
        ['Incumbent Label', leader.incumbentLabel],
        ['Country', leader.country],
        ['Jurisdiction', leader.jurisdiction],
        ['Institution', leader.institution],
        ['Branch Type', leader.branchType],
        ['Term Period', leader.termPeriod],
        ['Verification Status', leader.verificationStatus],
        ['Data Source', leader.dataSource],
        ['Budget Responsibility (USD)', leader.budgetResponsibilityUSD],
        ['Budget Execution %', leader.scorecard.budgetExecutionPct],
        ['Service Delivery %', leader.scorecard.serviceDeliveryPct],
        ['Audit Status', leader.scorecard.auditStatus],
        ['External Factors Context', leader.scorecard.externalFactorsNote],
        ...leader.scorecard.objectives.map((o) => [`Objective (${o.category}): ${o.title}`, `${o.status} | Target: ${o.targetValue} | Result: ${o.publishedResult}`]),
      ],
      `GGLRR_Dossier_${slug}.csv`
    );
    return;
  }
  exportToWordDoc(
    `${leader.officeTitle} — Responsibility Dossier`,
    `${leader.country} · ${leader.institution} · ${leader.termPeriod} · Status: ${leader.verificationStatus}`,
    [
      {
        heading: '1. Official Profile & Mandate',
        body: `Officeholder Reference: ${leader.incumbentLabel}\nBranch Type: ${leader.branchType}\nJurisdiction: ${leader.jurisdiction}\nPublic Contact Channel: ${leader.publicContact}\nData Source: ${leader.dataSource}\n\nJob Description:\n${leader.jobDescription}`,
      },
      {
        heading: '2. Constitutional & Legal Responsibilities',
        body: [
          ...leader.constitutionalMandates.map((m) => `• [Constitutional] ${m}`),
          ...leader.legalMandates.map((m) => `• [Legal Mandate] ${m}`),
          ...leader.publicServiceObligations.map((m) => `• [Public Service] ${m}`),
        ].join('\n'),
      },
      {
        heading: '3. Scorecard Summary (Personal vs. Institutional)',
        body: `Budget Responsibility: $${leader.budgetResponsibilityUSD.toLocaleString('en-US')}\nBudget Execution Rate: ${leader.scorecard.budgetExecutionPct}%\nService Delivery Index: ${leader.scorecard.serviceDeliveryPct}%\nAudit Status: ${leader.scorecard.auditStatus}\nExternal Factors Note: ${leader.scorecard.externalFactorsNote}\n\nObjectives:\n${leader.scorecard.objectives
          .map((o) => `• [${o.category}] ${o.title} — ${o.status}\n  Target: ${o.targetValue} | Published Result: ${o.publishedResult} (Source: ${o.source})`)
          .join('\n')}`,
      },
      {
        heading: '4. Right of Response',
        body: leader.rightOfResponse
          ? `Respondent: ${leader.rightOfResponse.respondent} (${leader.rightOfResponse.date})\nStatus: ${leader.rightOfResponse.status}\nStatement: ${leader.rightOfResponse.statement}`
          : 'No formal response statement submitted for this reporting cycle. Right of response remains open.',
      },
    ],
    `GGLRR_Dossier_${slug}.doc`
  );
}
