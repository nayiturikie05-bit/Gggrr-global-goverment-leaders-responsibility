import { useMemo, useState } from 'react';
import { Download, Plus, X } from 'lucide-react';
import { ALL_COUNTRIES, ALL_SECTORS } from '../data/seedData';
import type { PerformanceReport, PerformanceSector, VerificationStatus } from '../types';
import { exportToCSV } from '../utils/exportUtils';

interface PerformanceViewProps {
  reports: PerformanceReport[];
  onAddReport: (report: PerformanceReport) => void;
}

export function PerformanceView({ reports, onAddReport }: PerformanceViewProps) {
  const [countryFilter, setCountryFilter] = useState('All Countries');
  const [statusFilter, setStatusFilter] = useState<'All Statuses' | VerificationStatus>('All Statuses');
  const [sectorFilter, setSectorFilter] = useState<'All Sectors' | PerformanceSector>('All Sectors');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add form state
  const [sector, setSector] = useState<PerformanceSector>('Education Development');
  const [country, setCountry] = useState('Rwanda');
  const [indicator, setIndicator] = useState('');
  const [target, setTarget] = useState('');
  const [publishedResult, setPublishedResult] = useState('');
  const [progressPct, setProgressPct] = useState('80');
  const [reportingPeriod, setReportingPeriod] = useState('FY 2025/2026');
  const [responsibleInstitution, setResponsibleInstitution] = useState('');
  const [dataSource, setDataSource] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('Pending Audit');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (countryFilter !== 'All Countries' && r.country !== countryFilter) return false;
      if (statusFilter !== 'All Statuses' && r.verificationStatus !== statusFilter) return false;
      if (sectorFilter !== 'All Sectors' && r.sector !== sectorFilter) return false;
      return true;
    });
  }, [reports, countryFilter, statusFilter, sectorFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!indicator.trim() || !target.trim() || !publishedResult.trim() || !responsibleInstitution.trim() || !dataSource.trim()) {
      return;
    }
    const pctNum = Number(progressPct);
    onAddReport({
      id: `perf-user-${Date.now()}`,
      sector,
      country,
      region: country === 'Rwanda' ? 'Rwanda (Global HQ)' : 'Regional Network',
      indicator: indicator.trim(),
      target: target.trim(),
      publishedResult: publishedResult.trim(),
      progressPct: Number.isFinite(pctNum) ? Math.max(0, Math.min(100, pctNum)) : null,
      reportingPeriod: reportingPeriod.trim() || 'FY 2025/2026',
      responsibleInstitution: responsibleInstitution.trim(),
      dataSource: dataSource.trim(),
      verificationStatus,
      notes: notes.trim() || 'Added in local workspace session pending independent review.',
    });
    setIndicator('');
    setTarget('');
    setPublishedResult('');
    setResponsibleInstitution('');
    setDataSource('');
    setNotes('');
    setShowAddModal(false);
  };

  const handleExport = () => {
    exportToCSV(
      ['Sector', 'Country', 'Indicator', 'Target', 'Published Result', 'Progress %', 'Period', 'Institution', 'Data Source', 'Verification Status'],
      filtered.map((r) => [
        r.sector,
        r.country,
        r.indicator,
        r.target,
        r.publishedResult,
        r.progressPct ?? '',
        r.reportingPeriod,
        r.responsibleInstitution,
        r.dataSource,
        r.verificationStatus,
      ]),
      'GGLRR_Performance_Reports.csv'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE3EA] pb-5">
        <div>
          <p className="text-xs text-[#667085]">Module 4 · Twelve Core Accountability Sectors</p>
          <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
            Government Performance Reporting
          </h1>
          <p className="text-sm text-[#344054] mt-1 max-w-2xl">
            Every indicator identifies its official data source, reporting period, responsible institution, and verification status.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#DDE3EA] bg-white text-[#101828] hover:bg-[#F6F7F9] whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Filing
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-[#DDE3EA] p-4">
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter reports by country"
          className="px-3 py-2 text-sm border border-[#DDE3EA] bg-white"
        >
          {ALL_COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value as 'All Sectors' | PerformanceSector)}
          aria-label="Filter reports by sector"
          className="px-3 py-2 text-sm border border-[#DDE3EA] bg-white"
        >
          <option value="All Sectors">All 12 Sectors</option>
          {ALL_SECTORS.map((s) => <option key={s}>{s}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All Statuses' | VerificationStatus)}
          aria-label="Filter reports by verification status"
          className="px-3 py-2 text-sm border border-[#DDE3EA] bg-white"
        >
          <option value="All Statuses">All Verification Statuses</option>
          <option value="Verified">Verified</option>
          <option value="Pending Audit">Pending Audit</option>
          <option value="Partial Data">Partial Data</option>
          <option value="Self-Reported">Self-Reported</option>
        </select>
      </div>

      {/* Comparative Target Attainment Chart */}
      <section className="bg-white border border-[#DDE3EA] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#EEF1F4]">
          <h2 className="text-lg font-medium text-[#101828]">Reported Target Attainment Overview</h2>
          <span className="text-xs text-[#667085] tabular-nums">
            Showing {filtered.length} attributed indicator{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#667085] py-6 text-center">No indicators match the current filter selection.</p>
          ) : (
            filtered.map((row) => (
              <div key={`bar-${row.id}`} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
                <div className="md:col-span-4 truncate">
                  <span className="font-medium text-[#101828]">{row.sector}</span>
                  <span className="text-[#667085]"> · {row.country}</span>
                </div>
                <div className="md:col-span-6">
                  <div className="h-3 bg-[#EEF1F4] relative">
                    <div
                      className={`h-full transition-all ${
                        row.verificationStatus === 'Verified'
                          ? 'bg-[#1E3A5F]'
                          : row.verificationStatus === 'Pending Audit'
                          ? 'bg-[#B45309]'
                          : 'bg-[#64748B]'
                      }`}
                      style={{ width: `${Math.min(100, row.progressPct ?? 0)}%` }}
                    />
                  </div>
                </div>
                <div className="md:col-span-2 md:text-right font-mono tabular-nums text-[#101828]">
                  {row.progressPct !== null ? `${row.progressPct}%` : 'Incomplete'}
                  <span className="text-[#667085] font-sans ml-1.5">
                    {row.verificationStatus === 'Verified' ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Detailed Indicator Ledger */}
      <section className="bg-white border border-[#DDE3EA] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[920px]">
          <thead>
            <tr className="bg-[#F6F7F9] text-[#667085] border-b border-[#DDE3EA]">
              <th className="py-3 px-4 font-medium">Sector &amp; Indicator</th>
              <th className="py-3 px-4 font-medium">Country</th>
              <th className="py-3 px-4 font-medium">Target</th>
              <th className="py-3 px-4 font-medium">Published Result</th>
              <th className="py-3 px-4 font-medium">Responsible Institution &amp; Source</th>
              <th className="py-3 px-4 font-medium text-right">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1F4]">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-[#F6F7F9]/70 align-top">
                <td className="py-3.5 px-4 max-w-[270px]">
                  <p className="font-semibold text-[#101828]">{r.sector}</p>
                  <p className="text-[#344054] mt-0.5">{r.indicator}</p>
                  {r.notes && <p className="text-[11px] text-[#667085] mt-1">{r.notes}</p>}
                </td>
                <td className="py-3.5 px-4 text-[#344054] whitespace-nowrap">
                  <p>{r.country}</p>
                  <p className="text-[11px] text-[#667085]">{r.reportingPeriod}</p>
                </td>
                <td className="py-3.5 px-4 text-[#344054]">{r.target}</td>
                <td className="py-3.5 px-4 text-[#101828] font-medium tabular-nums">
                  {r.publishedResult}
                  {r.progressPct !== null && (
                    <p className="text-[11px] font-mono text-[#667085] mt-0.5">{r.progressPct}% attainment</p>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <p className="text-[#101828]">{r.responsibleInstitution}</p>
                  <p className="text-[11px] text-[#667085] mt-0.5">Source: {r.dataSource}</p>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <span
                    className={`font-medium ${
                      r.verificationStatus === 'Verified'
                        ? 'text-[#166534]'
                        : r.verificationStatus === 'Pending Audit'
                        ? 'text-[#B45309]'
                        : 'text-[#475569]'
                    }`}
                  >
                    {r.verificationStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Add Performance Report Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDE3EA] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-[#EEF1F4] pb-3">
              <div>
                <h3 className="text-lg font-serif font-medium text-[#101828]">Add Performance Report Filing</h3>
                <p className="text-xs text-[#667085] mt-0.5">Saved locally in your workspace with source attribution.</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-[#667085] hover:text-[#101828] cursor-pointer" aria-label="Close modal">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs text-[#475569]">Sector</span>
                  <select value={sector} onChange={(e) => setSector(e.target.value as PerformanceSector)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]">
                    {ALL_SECTORS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569]">Country</span>
                  <select value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]">
                    {ALL_COUNTRIES.filter((c) => c !== 'All Countries').map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[#475569]">Indicator Description *</span>
                <input required value={indicator} onChange={(e) => setIndicator(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" placeholder="e.g., Clean water access coverage in rural sectors" />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs text-[#475569]">Official Target *</span>
                  <input required value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" placeholder="e.g., 90%" />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569]">Published Result *</span>
                  <input required value={publishedResult} onChange={(e) => setPublishedResult(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" placeholder="e.g., 83.4%" />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569]">Attainment % (0–100)</span>
                  <input type="number" min={0} max={100} value={progressPct} onChange={(e) => setProgressPct(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] font-mono" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs text-[#475569]">Responsible Institution *</span>
                  <input required value={responsibleInstitution} onChange={(e) => setResponsibleInstitution(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" placeholder="e.g., Ministry of Infrastructure" />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569]">Reporting Period</span>
                  <input value={reportingPeriod} onChange={(e) => setReportingPeriod(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs text-[#475569]">Data Source Citation *</span>
                  <input required value={dataSource} onChange={(e) => setDataSource(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" placeholder="e.g., Annual Audit Bulletin 2026" />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569]">Verification Status</span>
                  <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]">
                    <option value="Verified">Verified</option>
                    <option value="Pending Audit">Pending Audit</option>
                    <option value="Partial Data">Partial Data</option>
                    <option value="Self-Reported">Self-Reported</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[#475569]">Context / External Factors Note</span>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]" />
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EEF1F4]">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs font-medium border border-[#DDE3EA] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] cursor-pointer">
                  Save Indicator Filing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
