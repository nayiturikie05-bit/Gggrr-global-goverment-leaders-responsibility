import { useMemo, useState } from 'react';
import { Search, Download, X, ChevronRight, FileText, Printer } from 'lucide-react';
import { ALL_COUNTRIES } from '../data/seedData';
import type { CurrencyCode, LeaderRecord, OfficeLevel, VerificationStatus } from '../types';
import { exportLeaderDossier, exportToCSV, formatCurrency } from '../utils/exportUtils';

interface DirectoryViewProps {
  leaders: LeaderRecord[];
  currency: CurrencyCode;
  initialCountry?: string;
}

const LEVELS: ('All Levels' | OfficeLevel)[] = [
  'All Levels',
  'Head of State / Executive',
  'Cabinet / Ministry',
  'Parliament / Senate',
  'Regional / Provincial',
  'City / District / Local',
  'Public Agency',
];

function statusTextClass(status: VerificationStatus): string {
  if (status === 'Verified') return 'text-[#166534]';
  if (status === 'Pending Audit') return 'text-[#B45309]';
  if (status === 'Partial Data') return 'text-[#475569]';
  return 'text-[#667085]';
}

export function DirectoryView({ leaders, currency, initialCountry }: DirectoryViewProps) {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>(initialCountry || 'All Countries');
  const [levelFilter, setLevelFilter] = useState<string>('All Levels');
  const [selectedLeader, setSelectedLeader] = useState<LeaderRecord | null>(leaders[0] ?? null);
  const [detailTab, setDetailTab] = useState<'mandate' | 'scorecard' | 'parliament'>('mandate');

  const filteredLeaders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leaders.filter((l) => {
      if (countryFilter !== 'All Countries' && l.country !== countryFilter) return false;
      if (levelFilter !== 'All Levels' && l.level !== levelFilter) return false;
      if (!q) return true;
      return (
        l.officeTitle.toLowerCase().includes(q) ||
        l.institution.toLowerCase().includes(q) ||
        l.country.toLowerCase().includes(q) ||
        l.jurisdiction.toLowerCase().includes(q) ||
        l.jobDescription.toLowerCase().includes(q)
      );
    });
  }, [leaders, search, countryFilter, levelFilter]);

  const activeLeader = selectedLeader && filteredLeaders.some((l) => l.id === selectedLeader.id)
    ? selectedLeader
    : filteredLeaders[0] ?? null;

  const handleExportListCSV = () => {
    exportToCSV(
      [
        'Office Title',
        'Country',
        'Institution',
        'Office Level',
        'Branch Type',
        'Term Period',
        'Budget Responsibility (USD)',
        'Budget Execution %',
        'Service Delivery %',
        'Verification Status',
        'Data Source',
      ],
      filteredLeaders.map((l) => [
        l.officeTitle,
        l.country,
        l.institution,
        l.level,
        l.branchType,
        l.termPeriod,
        l.budgetResponsibilityUSD,
        l.scorecard.budgetExecutionPct,
        l.scorecard.serviceDeliveryPct,
        l.verificationStatus,
        l.dataSource,
      ]),
      'GGLRR_Leaders_Directory.csv'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE3EA] pb-5">
        <div>
          <p className="text-xs text-[#667085]">Modules 2, 3 &amp; 6 · Public Officeholder Index</p>
          <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
            Global Leaders Directory &amp; Responsibility Register
          </h1>
          <p className="text-sm text-[#344054] mt-1 max-w-2xl">
            Official constitutional mandates, reporting obligations, and neutral scorecards separating personal
            officeholder duties from institutional performance.
          </p>
        </div>
        <button
          onClick={handleExportListCSV}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#DDE3EA] bg-white text-[#101828] hover:bg-[#F6F7F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export Directory CSV
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white border border-[#DDE3EA] p-4">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search office, ministry, country, or mandate..."
            className="w-full pl-9 pr-8 py-2 text-sm border border-[#DDE3EA] bg-[#F6F7F9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="w-full px-3 py-2 text-sm border border-[#DDE3EA] bg-white focus:outline-none focus:border-[#1E3A5F]"
          >
            {ALL_COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by office level"
            className="w-full px-3 py-2 text-sm border border-[#DDE3EA] bg-white focus:outline-none focus:border-[#1E3A5F]"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Directory List */}
        <div className="lg:col-span-5 bg-white border border-[#DDE3EA] divide-y divide-[#EEF1F4]">
          <div className="px-4 py-3 bg-[#F6F7F9] flex items-center justify-between text-xs text-[#667085]">
            <span>{filteredLeaders.length} public office profiles</span>
            <span>Click to inspect dossier</span>
          </div>

          {filteredLeaders.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#101828]">No matching offices found</p>
              <p className="text-xs text-[#667085] mt-1">Adjust your search keywords or reset filters.</p>
              <button
                onClick={() => {
                  setSearch('');
                  setCountryFilter('All Countries');
                  setLevelFilter('All Levels');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium bg-[#1E3A5F] text-white cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredLeaders.map((leader) => {
              const isSelected = activeLeader?.id === leader.id;
              return (
                <button
                  key={leader.id}
                  onClick={() => {
                    setSelectedLeader(leader);
                    setDetailTab('mandate');
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected ? 'bg-[#EEF3F8]' : 'hover:bg-[#F6F7F9]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-[#667085]">
                      {leader.country} · {leader.level} · {leader.branchType}
                    </p>
                    <p className="text-sm font-semibold text-[#101828] truncate">
                      {leader.officeTitle}
                    </p>
                    <p className="text-xs text-[#344054] truncate">{leader.institution}</p>
                    <p className="text-xs pt-0.5">
                      <span className={`font-medium ${statusTextClass(leader.verificationStatus)}`}>
                        {leader.verificationStatus}
                      </span>
                      <span className="text-[#94A3B8] mx-1.5">·</span>
                      <span className="text-[#667085] font-mono tabular-nums">
                        {formatCurrency(leader.budgetResponsibilityUSD, currency)} portfolio
                      </span>
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                      isSelected ? 'text-[#1E3A5F] translate-x-0.5' : 'text-[#94A3B8]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Responsibility Dossier Inspector */}
        <div className="lg:col-span-7 bg-white border border-[#DDE3EA]">
          {activeLeader ? (
            <div>
              {/* Dossier Header */}
              <div className="p-6 border-b border-[#DDE3EA]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#667085]">
                      {activeLeader.country} · {activeLeader.jurisdiction} · {activeLeader.branchType} Office
                    </p>
                    <h2 className="text-2xl font-serif font-medium text-[#101828]">
                      {activeLeader.officeTitle}
                    </h2>
                    <p className="text-sm text-[#344054]">{activeLeader.institution}</p>
                    <p className="text-xs text-[#667085]">
                      {activeLeader.incumbentLabel} · Term: {activeLeader.termPeriod}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 no-print">
                    <button
                      onClick={() => exportLeaderDossier(activeLeader, 'word')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DDE3EA] hover:bg-[#F6F7F9] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Word
                    </button>
                    <button
                      onClick={() => exportLeaderDossier(activeLeader, 'csv')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DDE3EA] hover:bg-[#F6F7F9] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DDE3EA] hover:bg-[#F6F7F9] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print / PDF
                    </button>
                  </div>
                </div>

                {/* Metadata strip */}
                <div className="mt-4 pt-4 border-t border-[#EEF1F4] flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#475569]">
                  <span>
                    Status:{' '}
                    <strong className={statusTextClass(activeLeader.verificationStatus)}>
                      {activeLeader.verificationStatus}
                    </strong>
                  </span>
                  <span>Public Contact: {activeLeader.publicContact}</span>
                  <span>Source: {activeLeader.dataSource}</span>
                  <span className="font-mono tabular-nums">Updated {activeLeader.lastUpdated}</span>
                </div>
              </div>

              {/* Detail Sub-tabs */}
              <div className="px-6 border-b border-[#DDE3EA] flex gap-6 bg-[#F6F7F9]">
                {[
                  { id: 'mandate', label: 'Responsibility Register' },
                  { id: 'scorecard', label: 'Performance Scorecard' },
                  { id: 'parliament', label: 'Legislative & Response' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setDetailTab(tab.id as typeof detailTab)}
                    className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      detailTab === tab.id
                        ? 'border-[#1E3A5F] text-[#101828]'
                        : 'border-transparent text-[#667085] hover:text-[#101828]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-6">
                {detailTab === 'mandate' && (
                  <>
                    <div>
                      <h3 className="text-xs font-semibold text-[#667085] mb-2">Official Job Description</h3>
                      <p className="text-sm leading-relaxed text-[#344054]">{activeLeader.jobDescription}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EEF1F4]">
                      <div>
                        <h3 className="text-xs font-semibold text-[#667085] mb-2">Constitutional Responsibilities</h3>
                        <ul className="space-y-2 text-sm text-[#344054] list-disc pl-4">
                          {activeLeader.constitutionalMandates.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold text-[#667085] mb-2">Legal Mandates &amp; Obligations</h3>
                        <ul className="space-y-2 text-sm text-[#344054] list-disc pl-4">
                          {activeLeader.legalMandates.map((m, i) => (
                            <li key={`l-${i}`}>{m}</li>
                          ))}
                          {activeLeader.publicServiceObligations.map((m, i) => (
                            <li key={`p-${i}`}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EEF1F4] text-sm">
                      <div>
                        <p className="text-xs text-[#667085]">Budget Responsibility</p>
                        <p className="mt-1 font-mono tabular-nums font-semibold text-[#101828]">
                          {formatCurrency(activeLeader.budgetResponsibilityUSD, currency, false)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#667085]">Reporting Obligations</p>
                        <p className="mt-1 text-[#344054]">{activeLeader.reportingObligations}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EEF1F4]">
                      <h3 className="text-xs font-semibold text-[#667085] mb-2">Public Commitments Logged</h3>
                      <ul className="space-y-1.5 text-sm text-[#344054] list-disc pl-4">
                        {activeLeader.publicCommitments.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {detailTab === 'scorecard' && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-[#EEF1F4]">
                      <div>
                        <p className="text-xs text-[#667085]">Achieved</p>
                        <p className="text-2xl font-mono tabular-nums font-semibold text-[#166534] mt-1">
                          {activeLeader.scorecard.achievedCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#667085]">In Progress</p>
                        <p className="text-2xl font-mono tabular-nums font-semibold text-[#1E3A5F] mt-1">
                          {activeLeader.scorecard.inProgressCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#667085]">Delayed</p>
                        <p className="text-2xl font-mono tabular-nums font-semibold text-[#B45309] mt-1">
                          {activeLeader.scorecard.delayedCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#667085]">Incomplete Data</p>
                        <p className="text-2xl font-mono tabular-nums font-semibold text-[#667085] mt-1">
                          {activeLeader.scorecard.incompleteCount}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-2">
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-[#475569]">Budget Execution Rate</span>
                          <span className="font-mono tabular-nums font-medium text-[#101828]">
                            {activeLeader.scorecard.budgetExecutionPct}%
                          </span>
                        </div>
                        <div className="h-2 bg-[#EEF1F4]">
                          <div
                            className="h-full bg-[#1E3A5F]"
                            style={{ width: `${Math.min(100, activeLeader.scorecard.budgetExecutionPct)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-[#475569]">Service Delivery Indicator</span>
                          <span className="font-mono tabular-nums font-medium text-[#101828]">
                            {activeLeader.scorecard.serviceDeliveryPct}%
                          </span>
                        </div>
                        <div className="h-2 bg-[#EEF1F4]">
                          <div
                            className="h-full bg-[#166534]"
                            style={{ width: `${Math.min(100, activeLeader.scorecard.serviceDeliveryPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Objectives table separating Personal vs Institutional */}
                    <div className="overflow-x-auto border border-[#EEF1F4]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F6F7F9] text-[#667085] border-b border-[#DDE3EA]">
                            <th className="py-2.5 px-3 font-medium">Objective &amp; Attribution</th>
                            <th className="py-2.5 px-3 font-medium">Target</th>
                            <th className="py-2.5 px-3 font-medium">Published Result</th>
                            <th className="py-2.5 px-3 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF1F4]">
                          {activeLeader.scorecard.objectives.map((obj, idx) => (
                            <tr key={idx}>
                              <td className="py-3 px-3">
                                <p className="text-[#101828] font-medium">{obj.title}</p>
                                <p className="text-[11px] text-[#667085] mt-0.5">
                                  {obj.category} · Source: {obj.source}
                                </p>
                              </td>
                              <td className="py-3 px-3 text-[#344054]">{obj.targetValue}</td>
                              <td className="py-3 px-3 text-[#101828]">{obj.publishedResult}</td>
                              <td
                                className={`py-3 px-3 text-right font-medium whitespace-nowrap ${
                                  obj.status === 'Achieved'
                                    ? 'text-[#166534]'
                                    : obj.status === 'Delayed'
                                    ? 'text-[#991B1B]'
                                    : obj.status === 'In Progress'
                                    ? 'text-[#1E3A5F]'
                                    : 'text-[#667085]'
                                }`}
                              >
                                {obj.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-[#F6F7F9] border border-[#EEF1F4] p-4 space-y-2 text-xs text-[#344054]">
                      <p>
                        <strong className="text-[#101828]">Audit Context:</strong>{' '}
                        {activeLeader.scorecard.auditStatus} · {activeLeader.scorecard.citizenFeedbackCount.toLocaleString()} citizen feedback items indexed.
                      </p>
                      <p>
                        <strong className="text-[#101828]">External Factors &amp; Nuance:</strong>{' '}
                        {activeLeader.scorecard.externalFactorsNote}
                      </p>
                      <p className="text-[#667085]">
                        Indicators distinguish personal office mandates from institutional delivery and do not imply fault or misconduct.
                      </p>
                    </div>
                  </>
                )}

                {detailTab === 'parliament' && (
                  <div className="space-y-6">
                    {activeLeader.parliamentaryNotes ? (
                      <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-[#667085]">Published Parliamentary Record</h3>
                        <dl className="divide-y divide-[#EEF1F4] text-sm border border-[#EEF1F4] px-4">
                          <div className="py-3 flex justify-between">
                            <dt className="text-[#667085]">Published Attendance</dt>
                            <dd className="font-mono tabular-nums font-medium text-[#101828]">
                              {activeLeader.parliamentaryNotes.attendancePct !== null
                                ? `${activeLeader.parliamentaryNotes.attendancePct}%`
                                : 'Not officially published'}
                            </dd>
                          </div>
                          <div className="py-3 flex justify-between">
                            <dt className="text-[#667085]">Bills / Measures Sponsored</dt>
                            <dd className="font-mono tabular-nums font-medium text-[#101828]">
                              {activeLeader.parliamentaryNotes.billsSponsored}
                            </dd>
                          </div>
                          <div className="py-3 flex justify-between">
                            <dt className="text-[#667085]">Questions Submitted</dt>
                            <dd className="font-mono tabular-nums font-medium text-[#101828]">
                              {activeLeader.parliamentaryNotes.questionsSubmitted}
                            </dd>
                          </div>
                          <div className="py-3 flex justify-between gap-4">
                            <dt className="text-[#667085]">Committees</dt>
                            <dd className="text-right text-[#101828]">
                              {activeLeader.parliamentaryNotes.committees.join(' · ')}
                            </dd>
                          </div>
                          <div className="py-3 flex justify-between gap-4">
                            <dt className="text-[#667085]">Voting Record</dt>
                            <dd className="text-right text-[#101828]">
                              {activeLeader.parliamentaryNotes.votingRecordStatus}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ) : (
                      <div className="bg-[#F6F7F9] border border-[#EEF1F4] p-4 text-sm text-[#475569]">
                        This is an <strong className="text-[#101828]">{activeLeader.branchType}</strong> executive or agency office.
                        Legislative roll-call voting and attendance records apply strictly to elected parliamentary chambers where published.
                      </div>
                    )}

                    <div className="pt-4 border-t border-[#EEF1F4] space-y-2">
                      <h3 className="text-xs font-semibold text-[#667085]">Right of Response Record</h3>
                      {activeLeader.rightOfResponse ? (
                        <div className="bg-[#F6F7F9] border border-[#EEF1F4] p-4 space-y-2">
                          <p className="text-xs text-[#667085]">
                            {activeLeader.rightOfResponse.respondent} · {activeLeader.rightOfResponse.date} ·{' '}
                            <span className="text-[#166534] font-medium">
                              {activeLeader.rightOfResponse.status}
                            </span>
                          </p>
                          <p className="text-sm leading-relaxed text-[#101828]">
                            “{activeLeader.rightOfResponse.statement}”
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-[#667085]">
                          No formal institutional clarification or appeal has been filed for the current reporting cycle.
                          Authorized institutional offices may submit a Right of Response statement via the Oversight &amp; Admin module.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-[#667085]">
              Select a public office from the directory to review its responsibility register.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
