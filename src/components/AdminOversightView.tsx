import { useState } from 'react';
import { Download, Printer, FileText, ShieldCheck } from 'lucide-react';
import { ALL_COUNTRIES, DEVELOPMENT_ROADMAP, REVENUE_MODEL_TIERS } from '../data/seedData';
import type {
  AuditLogEntry,
  BudgetEntry,
  CitizenReport,
  CurrencyCode,
  LeaderRecord,
  PerformanceReport,
  PublicProject,
  RightOfResponseRecord,
  UserRole,
} from '../types';
import {
  downloadFile,
  exportToCSV,
  exportToExcelXML,
  exportToWordDoc,
} from '../utils/exportUtils';

interface AdminOversightViewProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  leaders: LeaderRecord[];
  performanceReports: PerformanceReport[];
  budgets: BudgetEntry[];
  projects: PublicProject[];
  citizenReports: CitizenReport[];
  rightOfResponse: RightOfResponseRecord[];
  auditLogs: AuditLogEntry[];
  currency: CurrencyCode;
  onUpdateCitizenReport: (
    referenceId: string,
    status: CitizenReport['status'],
    classification: CitizenReport['classification'],
    responseMessage?: string
  ) => void;
  onAddRightOfResponse: (entry: RightOfResponseRecord) => void;
}

const ROLES: UserRole[] = [
  'Public Citizen',
  'Global Administrator',
  'National Institution',
  'Independent Oversight',
  'Authorized Auditor',
  'Researcher',
  'Journalist',
];

export function AdminOversightView({
  currentRole,
  onRoleChange,
  leaders,
  performanceReports,
  budgets,
  projects,
  citizenReports,
  rightOfResponse,
  auditLogs,
  currency,
  onUpdateCitizenReport,
  onAddRightOfResponse,
}: AdminOversightViewProps) {
  const [tab, setTab] = useState<'queue' | 'exports' | 'responses' | 'charter'>('queue');
  const [period, setPeriod] = useState<'Daily' | 'Monthly' | 'Quarterly' | 'Annual'>('Annual');

  // Triage response drafts
  const [activeRef, setActiveRef] = useState<string>(citizenReports[0]?.referenceId ?? '');
  const [nextStatus, setNextStatus] = useState<CitizenReport['status']>('Under Verification');
  const [nextClass, setNextClass] = useState<CitizenReport['classification']>('Corroborating Review');
  const [triageMessage, setTriageMessage] = useState('');

  // Right of response form
  const [rorEntity, setRorEntity] = useState('');
  const [rorCountry, setRorCountry] = useState('Rwanda');
  const [rorRef, setRorRef] = useState('');
  const [rorStatement, setRorStatement] = useState('');

  const canModerate =
    currentRole === 'Global Administrator' ||
    currentRole === 'Independent Oversight' ||
    currentRole === 'Authorized Auditor' ||
    currentRole === 'National Institution';

  const handleApplyTriage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRef || !canModerate) return;
    onUpdateCitizenReport(activeRef, nextStatus, nextClass, triageMessage.trim() || undefined);
    setTriageMessage('');
  };

  const handleRorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rorEntity.trim() || !rorRef.trim() || !rorStatement.trim()) return;
    onAddRightOfResponse({
      id: `ror-${Date.now()}`,
      entityName: rorEntity.trim(),
      country: rorCountry,
      relatedReportRef: rorRef.trim(),
      submittedDate: new Date().toISOString().slice(0, 10),
      status: canModerate ? 'Published' : 'Under Review',
      statement: rorStatement.trim(),
    });
    setRorEntity('');
    setRorRef('');
    setRorStatement('');
  };

  const exportFullReport = (format: 'pdf' | 'word' | 'excel' | 'csv' | 'json') => {
    const slug = `GGLRR_${period}_Report_${new Date().toISOString().slice(0, 10)}`;
    if (format === 'pdf') {
      window.print();
      return;
    }
    if (format === 'json') {
      downloadFile(
        JSON.stringify(
          {
            platform: 'GGLRR — Global Government Leaders Responsibility Report',
            founder: 'Nayituriki Emmanuel',
            headquarters: 'Rwanda',
            period,
            currency,
            generatedAt: new Date().toISOString(),
            leaders,
            performanceReports,
            budgets,
            projects,
            rightOfResponse,
          },
          null,
          2
        ),
        `${slug}.json`,
        'application/json;charset=utf-8;'
      );
      return;
    }
    if (format === 'word') {
      exportToWordDoc(
        `${period} Global Government Leaders Responsibility Report`,
        `Headquarters: Rwanda · Founder: Nayituriki Emmanuel · ${leaders.length} office profiles · ${performanceReports.length} sector indicators`,
        [
          {
            heading: 'Executive Coverage',
            body: `Period: ${period}\nOffice Profiles Indexed: ${leaders.length}\nPerformance Indicators: ${performanceReports.length}\nBudgets Tracked: ${budgets.length}\nPublic Projects: ${projects.length}\nCitizen Submissions Tracked: ${citizenReports.length}`,
          },
          {
            heading: 'Officeholder Mandate Highlights',
            body: leaders
              .map((l) => `• ${l.officeTitle} (${l.country}) — ${l.institution} | Exec: ${l.scorecard.budgetExecutionPct}% | Status: ${l.verificationStatus}`)
              .join('\n'),
          },
          {
            heading: 'Sector Performance Summary',
            body: performanceReports
              .map((p) => `• ${p.sector} (${p.country}): Target ${p.target} | Result ${p.publishedResult} [${p.verificationStatus}]`)
              .join('\n'),
          },
          {
            heading: 'Right of Response Disclosures',
            body: rightOfResponse
              .map((r) => `• ${r.entityName} (${r.relatedReportRef}, ${r.submittedDate}) — ${r.status}: "${r.statement}"`)
              .join('\n'),
          },
        ],
        `${slug}.doc`
      );
      return;
    }
    const headers = ['Category', 'Country', 'Item', 'Metric / Budget', 'Verification Status', 'Source / Note'];
    const rows: (string | number)[][] = [
      ...leaders.map((l) => ['Leader Office', l.country, l.officeTitle, `${l.scorecard.budgetExecutionPct}% exec.`, l.verificationStatus, l.dataSource]),
      ...performanceReports.map((p) => ['Performance', p.country, `${p.sector}: ${p.indicator}`, p.publishedResult, p.verificationStatus, p.dataSource]),
      ...budgets.map((b) => ['Budget', b.country, b.institution, `$${b.actualSpentUSD.toLocaleString()} spent`, b.verificationStatus, b.source]),
      ...projects.map((pr) => ['Project', pr.country, pr.name, `${pr.progressPct}% complete`, pr.verificationStatus, pr.verificationRecord]),
    ];
    if (format === 'excel') {
      exportToExcelXML(`GGLRR ${period}`, headers, rows, `${slug}.xls`);
    } else {
      exportToCSV(headers, rows, `${slug}.csv`);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE3EA] pb-5">
        <div>
          <p className="text-xs text-[#667085]">Modules 12, 13, 14 &amp; 15 · Governance Operations</p>
          <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
            Administration, Oversight &amp; Report Center
          </h1>
          <p className="text-sm text-[#344054] mt-1 max-w-2xl">
            Manage verification queues, Right of Response disclosures, immutable audit logs, downloadable reports, and GGLRR’s institutional charter.
          </p>
        </div>

        {/* Role Perspective Selector */}
        <label className="text-xs">
          <span className="text-[#667085] block mb-1">Active Role Perspective (Local Preview)</span>
          <select
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="px-3 py-2 text-xs font-medium border border-[#DDE3EA] bg-white"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF1F4] w-fit">
        {[
          { id: 'queue', label: 'Verification Queue & Audit Log' },
          { id: 'responses', label: `Right of Response (${rightOfResponse.length})` },
          { id: 'exports', label: 'Report Export Center' },
          { id: 'charter', label: 'Charter, Revenue & Roadmap' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              tab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-[#DDE3EA] p-6 space-y-4">
            <div className="border-b border-[#EEF1F4] pb-3">
              <h2 className="text-lg font-serif font-medium text-[#101828]">Citizen Report Triage</h2>
              <p className="text-xs text-[#667085] mt-0.5">
                {canModerate
                  ? `Signed into perspective: ${currentRole}. Actions append to the audit log.`
                  : `Viewing as ${currentRole} (read-only). Switch to Global Administrator, Independent Oversight, Authorized Auditor, or National Institution to triage cases.`}
              </p>
            </div>

            <form onSubmit={handleApplyTriage} className="space-y-4 text-xs">
              <label className="block">
                <span className="text-[#475569] font-medium">Select Case Reference</span>
                <select
                  value={activeRef}
                  onChange={(e) => setActiveRef(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white font-mono"
                >
                  {citizenReports.map((c) => (
                    <option key={c.referenceId} value={c.referenceId}>
                      {c.referenceId} — {c.title.slice(0, 48)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[#475569] font-medium">Update Status</span>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as CitizenReport['status'])}
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white"
                  >
                    <option value="Received">Received</option>
                    <option value="Under Verification">Under Verification</option>
                    <option value="Forwarded to Oversight">Forwarded to Oversight</option>
                    <option value="Response Published">Response Published</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[#475569] font-medium">Evidence Classification</span>
                  <select
                    value={nextClass}
                    onChange={(e) => setNextClass(e.target.value as CitizenReport['classification'])}
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white"
                  >
                    <option value="Unverified Submission">Unverified Submission</option>
                    <option value="Corroborating Review">Corroborating Review</option>
                    <option value="Verified Record">Verified Record</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-[#475569] font-medium">Official Response / Oversight Note</span>
                <textarea
                  rows={3}
                  value={triageMessage}
                  onChange={(e) => setTriageMessage(e.target.value)}
                  placeholder="Document factual verification step or official institution reply..."
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                />
              </label>

              <button
                type="submit"
                disabled={!canModerate}
                className="w-full py-2.5 text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] disabled:opacity-45 cursor-pointer"
              >
                Save Review Update &amp; Record Audit Log
              </button>
            </form>
          </div>

          {/* Audit Log */}
          <div className="lg:col-span-6 bg-white border border-[#DDE3EA]">
            <div className="p-5 border-b border-[#DDE3EA] bg-[#F6F7F9] flex justify-between items-center">
              <h2 className="text-sm font-semibold text-[#101828]">Audit &amp; Change Log</h2>
              <span className="text-xs font-mono tabular-nums text-[#667085]">{auditLogs.length} entries</span>
            </div>
            <div className="divide-y divide-[#EEF1F4] max-h-[420px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 text-xs space-y-1">
                  <div className="flex flex-wrap justify-between gap-2 text-[#667085]">
                    <span className="font-medium text-[#101828]">{log.action} · {log.target}</span>
                    <span className="font-mono text-[11px]">{log.timestamp}</span>
                  </div>
                  <p className="text-[#344054]">{log.details}</p>
                  <p className="text-[11px] text-[#667085]">Actor role: {log.actorRole}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'responses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {rightOfResponse.map((ror) => (
              <div key={ror.id} className="bg-white border border-[#DDE3EA] p-6 space-y-2">
                <p className="text-xs text-[#667085]">
                  {ror.country} · Ref: <span className="font-mono">{ror.relatedReportRef}</span> · {ror.submittedDate} ·{' '}
                  <span className={ror.status === 'Published' ? 'text-[#166534] font-medium' : 'text-[#B45309] font-medium'}>
                    {ror.status}
                  </span>
                </p>
                <h3 className="text-base font-serif font-medium text-[#101828]">{ror.entityName}</h3>
                <p className="text-sm text-[#344054] leading-relaxed">“{ror.statement}”</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DDE3EA] p-6 space-y-4">
            <h3 className="text-lg font-serif font-medium text-[#101828]">Submit Right of Response / Appeal</h3>
            <p className="text-xs text-[#667085]">
              Public institutions and officeholders may submit factual corrections or contextual clarifications alongside published indicators.
            </p>
            <form onSubmit={handleRorSubmit} className="space-y-3 text-xs">
              <label className="block">
                <span className="text-[#475569]">Institution / Official Office *</span>
                <input required value={rorEntity} onChange={(e) => setRorEntity(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[#475569]">Country</span>
                  <select value={rorCountry} onChange={(e) => setRorCountry(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white">
                    {ALL_COUNTRIES.filter((c) => c !== 'All Countries').map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[#475569]">Related Report Ref *</span>
                  <input required value={rorRef} onChange={(e) => setRorRef(e.target.value)} placeholder="e.g., proj-rw-3" className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] font-mono" />
                </label>
              </div>
              <label className="block">
                <span className="text-[#475569]">Formal Clarification Statement *</span>
                <textarea required rows={4} value={rorStatement} onChange={(e) => setRorStatement(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" />
              </label>
              <button type="submit" className="w-full py-2.5 bg-[#1E3A5F] text-white font-medium hover:bg-[#162C49] cursor-pointer">
                Lodge Response Statement
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'exports' && (
        <div className="bg-white border border-[#DDE3EA] p-6 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#EEF1F4] pb-4">
            <div>
              <h2 className="text-xl font-serif font-medium text-[#101828]">Consolidated Report Export Center</h2>
              <p className="text-xs text-[#667085] mt-1">
                Download structured institutional accountability packages in PDF/Print, Word, Excel, CSV, or JSON.
              </p>
            </div>
            <div className="flex gap-1 p-1 bg-[#F6F7F9]">
              {(['Daily', 'Monthly', 'Quarterly', 'Annual'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    period === p ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { id: 'pdf' as const, label: 'PDF / Print View', desc: 'Clean print-formatted institutional brief', icon: Printer },
              { id: 'word' as const, label: 'Word (.doc)', desc: 'Editable executive report dossier', icon: FileText },
              { id: 'excel' as const, label: 'Excel (.xls)', desc: 'SpreadsheetML multi-row table workbook', icon: Download },
              { id: 'csv' as const, label: 'CSV Data', desc: 'UTF-8 spreadsheet & BI export', icon: Download },
              { id: 'json' as const, label: 'JSON Archive', desc: 'Complete structured dataset snapshot', icon: Download },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => exportFullReport(item.id)}
                  className="text-left p-5 border border-[#DDE3EA] hover:border-[#1E3A5F] hover:bg-[#F6F7F9] transition-colors cursor-pointer space-y-2"
                >
                  <Icon className="w-5 h-5 text-[#1E3A5F]" />
                  <p className="text-sm font-semibold text-[#101828]">{item.label}</p>
                  <p className="text-xs text-[#667085]">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'charter' && (
        <div className="space-y-8">
          {/* Identity & Safeguards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#DDE3EA] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1E3A5F]">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="text-xl font-serif font-medium text-[#101828]">Institutional Charter &amp; Safeguards</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#344054]">
                GGLRR (Global Government Leaders Responsibility Report) is founded by <strong>Nayituriki Emmanuel</strong> with headquarters in <strong>Rwanda</strong>. Its core mission is transparent, politically neutral public accountability: <em>Every Leader Accountable. Every Citizen Informed.</em>
              </p>
              <ul className="space-y-2 text-xs text-[#344054] list-disc pl-5">
                <li>Does not present itself as a government authority, court, or international tribunal.</li>
                <li>Never publishes unverified accusations as verified facts or exposes confidential whistleblowers.</li>
                <li>Separates an officeholder’s personal legal mandate from broader institutional outcomes and external shocks.</li>
                <li>Maintains strict editorial independence from pay-to-influence subscriptions.</li>
              </ul>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DDE3EA] p-6 space-y-4">
              <h3 className="text-lg font-serif font-medium text-[#101828]">Sustainability &amp; Revenue Model</h3>
              <div className="divide-y divide-[#EEF1F4]">
                {REVENUE_MODEL_TIERS.map((tier) => (
                  <div key={tier.name} className="py-3 space-y-1">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#101828]">{tier.name}</span>
                      <span className="font-mono text-[#1E3A5F]">{tier.price}</span>
                    </div>
                    <p className="text-[11px] text-[#667085]">{tier.audience}</p>
                    <p className="text-xs text-[#344054]">{tier.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 8-Stage Roadmap */}
          <div className="bg-white border border-[#DDE3EA] p-6 space-y-4">
            <h3 className="text-xl font-serif font-medium text-[#101828]">Eight-Stage Global Development Roadmap</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEVELOPMENT_ROADMAP.map((item) => (
                <div key={item.stage} className="border border-[#EEF1F4] bg-[#F6F7F9] p-4 space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-mono font-semibold text-[#1E3A5F]">{item.stage}</span>
                    <span className={item.status === 'Active' ? 'text-[#166534] font-medium' : 'text-[#667085]'}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#101828]">{item.title}</p>
                  <p className="text-xs text-[#475569] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
