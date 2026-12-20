import { useMemo, useState } from 'react';
import { Download, Building2 } from 'lucide-react';
import { ALL_COUNTRIES } from '../data/seedData';
import type { BudgetEntry, CurrencyCode, PublicProject } from '../types';
import { CURRENCY_RATES, exportToCSV, exportToExcelXML, formatCurrency } from '../utils/exportUtils';

interface BudgetProjectsViewProps {
  budgets: BudgetEntry[];
  projects: PublicProject[];
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

const INFRA_IMG = '/src/assets/images/report_infrastructure_corridor_1797806024742.jpg';

export function BudgetProjectsView({
  budgets,
  projects,
  currency,
  onCurrencyChange,
}: BudgetProjectsViewProps) {
  const [subTab, setSubTab] = useState<'budgets' | 'projects'>('budgets');
  const [countryFilter, setCountryFilter] = useState('All Countries');
  const [sectorFilter, setSectorFilter] = useState('All Sectors');
  const [selectedProject, setSelectedProject] = useState<PublicProject | null>(projects[0] ?? null);
  const [imgError, setImgError] = useState(false);

  const filteredBudgets = useMemo(
    () => budgets.filter((b) => countryFilter === 'All Countries' || b.country === countryFilter),
    [budgets, countryFilter]
  );

  const filteredProjects = useMemo(
    () =>
      projects.filter((p) => {
        if (countryFilter !== 'All Countries' && p.country !== countryFilter) return false;
        if (sectorFilter !== 'All Sectors' && p.sector !== sectorFilter) return false;
        return true;
      }),
    [projects, countryFilter, sectorFilter]
  );

  const totals = useMemo(() => {
    const approved = filteredBudgets.reduce((s, b) => s + b.approvedUSD, 0);
    const allocated = filteredBudgets.reduce((s, b) => s + b.allocatedUSD, 0);
    const spent = filteredBudgets.reduce((s, b) => s + b.actualSpentUSD, 0);
    const contracts = filteredBudgets.reduce((s, b) => s + b.procurementContracts, 0);
    return { approved, allocated, spent, contracts };
  }, [filteredBudgets]);

  const maxBudgetValue = Math.max(...filteredBudgets.map((b) => b.approvedUSD), 1);

  const handleExport = (kind: 'csv' | 'excel') => {
    if (subTab === 'budgets') {
      const headers = [
        'Country',
        'Institution',
        'Fiscal Year',
        'Sector',
        `Approved (${currency})`,
        `Allocated (${currency})`,
        `Actual Spent (${currency})`,
        'Execution %',
        'Contracts',
        'Audit Summary',
        'Verification Status',
      ];
      const rate = CURRENCY_RATES[currency].rateFromUSD;
      const rows = filteredBudgets.map((b) => [
        b.country,
        b.institution,
        b.fiscalYear,
        b.sector,
        Math.round(b.approvedUSD * rate),
        Math.round(b.allocatedUSD * rate),
        Math.round(b.actualSpentUSD * rate),
        Number(((b.actualSpentUSD / Math.max(b.allocatedUSD, 1)) * 100).toFixed(1)),
        b.procurementContracts,
        b.auditSummary,
        b.verificationStatus,
      ]);
      if (kind === 'excel') {
        exportToExcelXML('Public Budgets', headers, rows, `GGLRR_Budgets_${currency}.xls`);
      } else {
        exportToCSV(headers, rows, `GGLRR_Budgets_${currency}.csv`);
      }
    } else {
      const headers = [
        'Project Name',
        'Country',
        'Location',
        'Sector',
        'Implementing Institution',
        `Budget (${currency})`,
        'Progress %',
        'Target Completion',
        'Status',
        'Verification Status',
      ];
      const rate = CURRENCY_RATES[currency].rateFromUSD;
      const rows = filteredProjects.map((p) => [
        p.name,
        p.country,
        p.location,
        p.sector,
        p.implementingInstitution,
        Math.round(p.budgetUSD * rate),
        p.progressPct,
        p.targetCompletion,
        p.status,
        p.verificationStatus,
      ]);
      if (kind === 'excel') {
        exportToExcelXML('Public Projects', headers, rows, `GGLRR_Projects_${currency}.xls`);
      } else {
        exportToCSV(headers, rows, `GGLRR_Projects_${currency}.csv`);
      }
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE3EA] pb-5">
        <div>
          <p className="text-xs text-[#667085]">Modules 7 &amp; 8 · Public Finance &amp; Capital Delivery</p>
          <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
            Budget Transparency &amp; Public Projects
          </h1>
          <p className="text-sm text-[#344054] mt-1 max-w-2xl">
            Follow approved budgets, allocations, actual expenditure, procurement counts, audit status, and verified development projects in multiple currencies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            aria-label="Select display currency"
            className="px-3 py-2 text-xs font-mono border border-[#DDE3EA] bg-white"
          >
            {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <button
            onClick={() => handleExport('excel')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#DDE3EA] bg-white hover:bg-[#F6F7F9] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Excel
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#DDE3EA] bg-white hover:bg-[#F6F7F9] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Sub-tabs & Country Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#DDE3EA] px-4 py-3">
        <div className="flex items-center gap-1 p-1 bg-[#F6F7F9]">
          <button
            onClick={() => setSubTab('budgets')}
            className={`px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'budgets' ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
            }`}
          >
            Public Budgets &amp; Audits
          </button>
          <button
            onClick={() => setSubTab('projects')}
            className={`px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'projects' ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
            }`}
          >
            Public Development Projects ({projects.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="px-3 py-1.5 text-xs border border-[#DDE3EA] bg-white"
          >
            {ALL_COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>

          {subTab === 'projects' && (
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              aria-label="Filter by project sector"
              className="px-3 py-1.5 text-xs border border-[#DDE3EA] bg-white"
            >
              <option value="All Sectors">All Project Types</option>
              {['Schools', 'Hospitals', 'Roads', 'Bridges', 'Water Supply', 'Electricity', 'Public Housing', 'Agriculture', 'Employment'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {subTab === 'budgets' ? (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#DDE3EA] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DDE3EA]">
            <div className="p-5">
              <p className="text-xs text-[#667085]">Approved Budget</p>
              <p className="mt-1.5 text-2xl font-mono tabular-nums font-semibold text-[#101828]">
                {formatCurrency(totals.approved, currency)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#667085]">Allocated</p>
              <p className="mt-1.5 text-2xl font-mono tabular-nums font-semibold text-[#1E3A5F]">
                {formatCurrency(totals.allocated, currency)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#667085]">Actual Expenditure</p>
              <p className="mt-1.5 text-2xl font-mono tabular-nums font-semibold text-[#166534]">
                {formatCurrency(totals.spent, currency)}
              </p>
              <p className="text-[11px] font-mono tabular-nums text-[#667085] mt-0.5">
                {totals.allocated > 0 ? ((totals.spent / totals.allocated) * 100).toFixed(1) : '0.0'}% of allocated
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#667085]">Procurement Contracts</p>
              <p className="mt-1.5 text-2xl font-mono tabular-nums font-semibold text-[#101828]">
                {totals.contracts.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#667085] mt-0.5">Indicative reference count</p>
            </div>
          </div>

          {/* Inline SVG Budget Execution Visualization */}
          <div className="bg-white border border-[#DDE3EA] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#EEF1F4]">
              <h2 className="text-lg font-medium text-[#101828]">Approved vs. Actual Expenditure Comparison</h2>
              <div className="flex items-center gap-4 text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2 bg-[#CBD5E1] inline-block" /> Approved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2 bg-[#1E3A5F] inline-block" /> Actual Spent
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {filteredBudgets.map((b) => {
                const approvedPct = (b.approvedUSD / maxBudgetValue) * 100;
                const spentPct = (b.actualSpentUSD / maxBudgetValue) * 100;
                const execPct = ((b.actualSpentUSD / Math.max(b.allocatedUSD, 1)) * 100).toFixed(1);
                return (
                  <div key={`viz-${b.id}`} className="space-y-1">
                    <div className="flex flex-wrap justify-between gap-2 text-xs">
                      <span className="font-medium text-[#101828]">
                        {b.country} · {b.institution}
                      </span>
                      <span className="font-mono tabular-nums text-[#475569]">
                        {formatCurrency(b.actualSpentUSD, currency)} / {formatCurrency(b.approvedUSD, currency)} ({execPct}% exec.)
                      </span>
                    </div>
                    <div className="h-4 bg-[#F6F7F9] relative">
                      <div
                        className="absolute inset-y-0 left-0 bg-[#CBD5E1]"
                        style={{ width: `${Math.max(2, approvedPct)}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 bg-[#1E3A5F]"
                        style={{ width: `${Math.max(1, spentPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expenditure Ledger Table */}
          <div className="bg-white border border-[#DDE3EA] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[920px]">
              <thead>
                <tr className="bg-[#F6F7F9] text-[#667085] border-b border-[#DDE3EA]">
                  <th className="py-3 px-4 font-medium">Institution &amp; Sector</th>
                  <th className="py-3 px-4 font-medium text-right">Approved</th>
                  <th className="py-3 px-4 font-medium text-right">Allocated</th>
                  <th className="py-3 px-4 font-medium text-right">Actual Spent</th>
                  <th className="py-3 px-4 font-medium text-right">Exec. %</th>
                  <th className="py-3 px-4 font-medium">Audit &amp; Source Note</th>
                  <th className="py-3 px-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F4]">
                {filteredBudgets.map((b) => {
                  const exec = ((b.actualSpentUSD / Math.max(b.allocatedUSD, 1)) * 100).toFixed(1);
                  return (
                    <tr key={b.id} className="hover:bg-[#F6F7F9]/70 align-top">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#101828]">{b.institution}</p>
                        <p className="text-[11px] text-[#667085] mt-0.5">
                          {b.country} · {b.sector} · {b.fiscalYear}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#344054]">
                        {formatCurrency(b.approvedUSD, currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#344054]">
                        {formatCurrency(b.allocatedUSD, currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#101828]">
                        {formatCurrency(b.actualSpentUSD, currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#1E3A5F]">
                        {exec}%
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <p className="text-[#344054]">{b.auditSummary}</p>
                        <p className="text-[11px] text-[#667085] mt-0.5">
                          {b.procurementContracts} contracts · {b.source}
                        </p>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-medium whitespace-nowrap ${
                          b.verificationStatus === 'Verified'
                            ? 'text-[#166534]'
                            : b.verificationStatus === 'Pending Audit'
                            ? 'text-[#B45309]'
                            : 'text-[#475569]'
                        }`}
                      >
                        {b.verificationStatus}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Editorial Infrastructure Spotlight Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE3EA] items-stretch overflow-hidden">
            <div className="lg:col-span-5 h-56 lg:h-auto bg-[#EEF1F4] relative">
              {!imgError ? (
                <img
                  src={INFRA_IMG}
                  alt="Modern regional public hospital pavilion and landscaped civic plaza"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#667085]">
                  <Building2 className="w-10 h-10 opacity-50" />
                </div>
              )}
            </div>
            <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-center space-y-2.5">
              <p className="text-xs text-[#667085]">Public Capital Delivery Tracker</p>
              <h2 className="text-2xl font-serif font-medium text-[#101828]">
                Infrastructure, Health, Education &amp; Water Projects
              </h2>
              <p className="text-sm leading-relaxed text-[#344054]">
                Tracks location, implementing agency, total budget, physical completion percentage, target delivery dates, and attached verification records — helping citizens inspect progress before commissioning.
              </p>
            </div>
          </div>

          {/* Projects Grid + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-[#DDE3EA] divide-y divide-[#EEF1F4]">
              {filteredProjects.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#667085]">No public projects match the current filter.</p>
              ) : (
                filteredProjects.map((proj) => {
                  const isSel = selectedProject?.id === proj.id;
                  return (
                    <button
                      key={proj.id}
                      onClick={() => setSelectedProject(proj)}
                      className={`w-full text-left p-5 transition-colors cursor-pointer space-y-2.5 ${
                        isSel ? 'bg-[#EEF3F8]' : 'hover:bg-[#F6F7F9]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#667085]">
                            {proj.country} · {proj.location} · {proj.sector}
                          </p>
                          <h3 className="text-sm font-semibold text-[#101828] mt-0.5">{proj.name}</h3>
                        </div>
                        <span
                          className={`text-xs font-medium whitespace-nowrap ${
                            proj.status === 'On Track' || proj.status === 'Completed'
                              ? 'text-[#166534]'
                              : proj.status === 'Delayed'
                              ? 'text-[#991B1B]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center pt-1">
                        <div className="sm:col-span-7">
                          <div className="h-2 bg-[#E4E8EE]">
                            <div
                              className={`h-full ${
                                proj.status === 'Delayed' ? 'bg-[#991B1B]' : 'bg-[#1E3A5F]'
                              }`}
                              style={{ width: `${Math.min(100, proj.progressPct)}%` }}
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-5 flex justify-between sm:justify-end gap-4 text-xs font-mono tabular-nums text-[#344054]">
                          <span>{proj.progressPct}% complete</span>
                          <span>{formatCurrency(proj.budgetUSD, currency)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#DDE3EA] p-6 space-y-4">
              {selectedProject ? (
                <>
                  <div className="border-b border-[#EEF1F4] pb-4">
                    <p className="text-xs text-[#667085]">
                      {selectedProject.sector} · {selectedProject.country}
                    </p>
                    <h3 className="text-lg font-serif font-medium text-[#101828] mt-1">
                      {selectedProject.name}
                    </h3>
                  </div>

                  <dl className="divide-y divide-[#EEF1F4] text-xs">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#667085]">Location</dt>
                      <dd className="text-right text-[#101828]">{selectedProject.location}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#667085]">Implementing Agency</dt>
                      <dd className="text-right text-[#101828]">{selectedProject.implementingInstitution}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#667085]">Project Budget</dt>
                      <dd className="text-right font-mono tabular-nums font-semibold text-[#101828]">
                        {formatCurrency(selectedProject.budgetUSD, currency, false)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#667085]">Target Completion</dt>
                      <dd className="text-right font-mono tabular-nums text-[#101828]">
                        {selectedProject.targetCompletion}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#667085]">Verification Status</dt>
                      <dd className="text-right font-medium text-[#166534]">
                        {selectedProject.verificationStatus}
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-2 border-t border-[#EEF1F4] space-y-2 text-xs text-[#344054]">
                    <p>
                      <strong className="text-[#101828]">Verification Record:</strong>{' '}
                      {selectedProject.verificationRecord}
                    </p>
                    <p className="leading-relaxed text-[#475569]">{selectedProject.notes}</p>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#667085]">Select a project to view details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
