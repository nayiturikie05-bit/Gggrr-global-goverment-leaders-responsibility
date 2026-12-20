import { useState } from 'react';
import { ArrowRight, Globe2, FileCheck2, ShieldCheck, Building2 } from 'lucide-react';
import { GLOBAL_REGIONS } from '../data/seedData';
import type {
  BudgetEntry,
  CitizenReport,
  CurrencyCode,
  LeaderRecord,
  NavView,
  PerformanceReport,
  RegionCoverage,
} from '../types';
import { formatCurrency } from '../utils/exportUtils';

interface OverviewViewProps {
  leaders: LeaderRecord[];
  performanceReports: PerformanceReport[];
  budgets: BudgetEntry[];
  citizenReports: CitizenReport[];
  currency: CurrencyCode;
  onNavigate: (view: NavView, preselectCountry?: string) => void;
}

const HERO_IMG = '/src/assets/images/hero_civic_kigali_1797806024352.jpg';
const ARCHIVE_IMG = '/src/assets/images/report_global_archive_1797806023717.jpg';

export function OverviewView({
  leaders,
  performanceReports,
  budgets,
  citizenReports,
  currency,
  onNavigate,
}: OverviewViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionCoverage>(GLOBAL_REGIONS[0]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [archiveImgError, setArchiveImgError] = useState(false);

  const totalCountries = GLOBAL_REGIONS.reduce((sum, r) => sum + r.countriesCovered, 0);
  const totalBudgetTrackedUSD = budgets.reduce((sum, b) => sum + b.approvedUSD, 0);
  const totalSpentUSD = budgets.reduce((sum, b) => sum + b.actualSpentUSD, 0);
  const verifiedReports = performanceReports.filter((r) => r.verificationStatus === 'Verified').length;
  const openCitizenCases = citizenReports.filter((c) => c.status !== 'Resolved').length;

  const avgExecution = totalBudgetTrackedUSD > 0
    ? ((totalSpentUSD / totalBudgetTrackedUSD) * 100).toFixed(1)
    : '0.0';

  const sectorHighlights = performanceReports.slice(0, 8);

  return (
    <div className="space-y-10 pb-12">
      {/* Editorial Hero Split — 2-column balanced */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE3EA] items-stretch overflow-hidden">
        <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-5">
            <p className="text-xs font-medium text-[#667085]">
              Global Governance Accountability Initiative · Headquartered in Rwanda
            </p>
            <h1 className="text-3xl lg:text-[42px] font-medium leading-[1.12] tracking-tight text-[#101828]">
              Every Leader Accountable. Every Citizen Informed.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#344054] max-w-xl">
              An independent, evidence-based platform documenting the official mandates, budgets, public projects,
              and verified performance records of government leaders worldwide — beginning with Rwanda’s public
              leadership structure.
            </p>
          </div>

          <div className="pt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('directory')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Leaders Directory
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('citizen')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#DDE3EA] bg-white text-[#101828] hover:bg-[#F6F7F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Submit Citizen Report
              </button>
            </div>
            <p className="text-xs text-[#667085]">
              Founder: Nayituriki Emmanuel · Independent oversight model · Illustrative baseline dataset for demonstration
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[380px] bg-[#1E3A5F]">
          {!heroImgError ? (
            <img
              src={HERO_IMG}
              alt="Modern civic government buildings across the terraced hills of Kigali, Rwanda"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white/90 bg-gradient-to-br from-[#1E3A5F] to-[#101828]">
              <Building2 className="w-12 h-12 mb-3 opacity-80" />
              <p className="font-serif text-xl">GGLRR Global Headquarters</p>
              <p className="text-xs text-white/70 mt-1">Kigali, Republic of Rwanda</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-6 py-4 text-white">
            <p className="text-xs text-white/90 font-medium">
              Fig. 1 — Kigali, Rwanda · Founding Headquarters &amp; National Pilot Structure
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#DDE3EA] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DDE3EA]">
        <div className="p-6">
          <p className="text-xs text-[#667085]">Jurisdictions Modeled</p>
          <p className="mt-2 text-2xl lg:text-3xl font-semibold text-[#101828] tabular-nums font-mono">
            {totalCountries}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            Across 7 regional hubs · {leaders.length} sample dossiers loaded
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#667085]">Public Budget Tracked</p>
          <p className="mt-2 text-2xl lg:text-3xl font-semibold text-[#101828] tabular-nums font-mono">
            {formatCurrency(totalBudgetTrackedUSD, currency)}
          </p>
          <p className="mt-1 text-xs text-[#667085] tabular-nums">
            {avgExecution}% aggregate spent · FY 2025/2026 baseline
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#667085]">Verified Sector Filings</p>
          <p className="mt-2 text-2xl lg:text-3xl font-semibold text-[#166534] tabular-nums font-mono">
            {verifiedReports} / {performanceReports.length}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            Attributed to official bulletins &amp; audit sources
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#667085]">Active Citizen Cases</p>
          <p className="mt-2 text-2xl lg:text-3xl font-semibold text-[#1E3A5F] tabular-nums font-mono">
            {openCitizenCases}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            {citizenReports.length} total tracked · Confidential channel open
          </p>
        </div>
      </section>

      {/* Interactive Global Reporting Structure Map */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DDE3EA] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#EEF1F4]">
            <div>
              <h2 className="text-xl font-medium text-[#101828]">Global Reporting Structure</h2>
              <p className="text-xs text-[#667085] mt-1">
                Select a regional hub to inspect coverage scope, active accountability standards, and pilot status.
              </p>
            </div>
            <span className="text-xs text-[#667085] tabular-nums">
              7 Regional Networks · Starting from Kigali, Rwanda
            </span>
          </div>

          {/* Clean inline SVG stylized world map */}
          <div className="mt-5 relative bg-[#F6F7F9] border border-[#EEF1F4] overflow-hidden">
            <svg
              viewBox="0 0 1000 440"
              className="w-full h-auto block"
              role="img"
              aria-label="Global reporting structure map showing Rwanda Headquarters and six regional hubs"
            >
              {/* Subtle graticule grid */}
              {[88, 176, 264, 352].map((y) => (
                <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="#E4E8EE" strokeWidth="1" />
              ))}
              {[200, 400, 600, 800].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="440" stroke="#E4E8EE" strokeWidth="1" />
              ))}

              {/* Simplified continents — neutral civic cartography */}
              <g fill="#DCE3EC" stroke="#C5D0DD" strokeWidth="1">
                {/* North America */}
                <path d="M118,86 L252,72 L308,110 L292,158 L244,186 L210,192 L188,162 L144,148 L112,118 Z" />
                {/* Greenland */}
                <path d="M322,38 L374,34 L388,68 L340,76 Z" />
                {/* South America */}
                <path d="M224,210 L282,208 L314,254 L298,324 L264,386 L242,368 L236,304 L214,254 Z" />
                {/* Europe */}
                <path d="M454,84 L558,74 L604,104 L574,142 L512,148 L466,138 L448,114 Z" />
                {/* Africa */}
                <path d="M446,162 L538,154 L592,188 L612,246 L584,322 L548,368 L516,356 L496,294 L452,256 L432,208 Z" />
                {/* Asia */}
                <path d="M582,82 L764,74 L842,118 L826,184 L768,236 L706,246 L658,214 L610,174 L592,130 Z" />
                {/* Southeast Asia / Indonesia simplified */}
                <path d="M736,258 L788,262 L808,284 L758,282 Z" />
                {/* Australia */}
                <path d="M776,308 L858,302 L884,344 L852,374 L786,366 Z" />
              </g>

              {/* Hub connection arcs originating from Rwanda HQ */}
              {GLOBAL_REGIONS.filter((r) => r.id !== 'rwanda-hq').map((region) => (
                <path
                  key={`arc-${region.id}`}
                  d={`M 562 266 Q ${(562 + region.coordinates.x) / 2} ${Math.min(266, region.coordinates.y) - 42} ${region.coordinates.x} ${region.coordinates.y}`}
                  fill="none"
                  stroke={selectedRegion.id === region.id ? '#1E3A5F' : '#94A3B8'}
                  strokeWidth={selectedRegion.id === region.id ? 2 : 1}
                  strokeDasharray={selectedRegion.id === region.id ? 'none' : '4 4'}
                  opacity={selectedRegion.id === region.id ? 0.9 : 0.55}
                />
              ))}

              {/* Region Interactive Markers */}
              {GLOBAL_REGIONS.map((region) => {
                const isSelected = selectedRegion.id === region.id;
                const isHQ = region.id === 'rwanda-hq';
                return (
                  <g
                    key={region.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedRegion(region)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select region ${region.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRegion(region);
                      }
                    }}
                  >
                    <circle
                      cx={region.coordinates.x}
                      cy={region.coordinates.y}
                      r={isSelected ? 15 : isHQ ? 12 : 9}
                      fill={isHQ ? '#1E3A5F' : isSelected ? '#1E3A5F' : '#FFFFFF'}
                      fillOpacity={isSelected ? 0.16 : 0.9}
                      stroke={isHQ || isSelected ? '#1E3A5F' : '#475569'}
                      strokeWidth={isSelected ? 2 : 1.5}
                    />
                    <circle
                      cx={region.coordinates.x}
                      cy={region.coordinates.y}
                      r={isHQ ? 5.5 : 4}
                      fill={isHQ ? '#1E3A5F' : isSelected ? '#1E3A5F' : '#475569'}
                    />
                    <text
                      x={region.coordinates.x + (region.coordinates.x > 700 ? -12 : 12)}
                      y={region.coordinates.y + (isHQ ? 20 : 4)}
                      textAnchor={region.coordinates.x > 700 ? 'end' : 'start'}
                      className="text-[11px] font-medium select-none"
                      fill={isSelected ? '#101828' : '#344054'}
                    >
                      {region.id === 'rwanda-hq' ? 'Rwanda HQ' : region.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive region filter buttons */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {GLOBAL_REGIONS.map((region) => (
              <button
                key={region.id}
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedRegion.id === region.id
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                    : 'bg-white text-[#344054] border-[#DDE3EA] hover:bg-[#F6F7F9]'
                }`}
              >
                {region.id === 'rwanda-hq' ? 'Rwanda HQ' : region.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Region Detail Column */}
        <div className="lg:col-span-4 bg-white border border-[#DDE3EA] p-6 space-y-5">
          <div className="border-b border-[#EEF1F4] pb-4">
            <p className="text-xs text-[#667085]">{selectedRegion.status}</p>
            <h3 className="text-xl font-serif font-medium text-[#101828] mt-1">
              {selectedRegion.name}
            </h3>
            <p className="text-xs text-[#475569] mt-1">Coordination Hub: {selectedRegion.hub}</p>
          </div>

          <p className="text-sm leading-relaxed text-[#344054]">{selectedRegion.summary}</p>

          <dl className="divide-y divide-[#EEF1F4] text-sm border-t border-b border-[#EEF1F4]">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#667085]">Countries Modeled</dt>
              <dd className="font-mono tabular-nums font-medium text-[#101828]">
                {selectedRegion.countriesCovered}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#667085]">Target Offices Indexed</dt>
              <dd className="font-mono tabular-nums font-medium text-[#101828]">
                {selectedRegion.profilesIndexed}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[#667085] text-xs mb-1">Active Reference Standards</dt>
              <dd className="text-[#101828] text-xs leading-relaxed">
                {selectedRegion.activeStandards}
              </dd>
            </div>
          </dl>

          <button
            onClick={() =>
              onNavigate('directory', selectedRegion.id === 'rwanda-hq' ? 'Rwanda' : undefined)
            }
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition-colors cursor-pointer"
          >
            View Regional Dossiers
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Accountability Snapshot by Sector + Institutional Methodology */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#DDE3EA] p-6">
          <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#EEF1F4]">
            <div>
              <h2 className="text-xl font-medium text-[#101828]">Accountability Indicators</h2>
              <p className="text-xs text-[#667085] mt-1">
                Snapshot across public sectors comparing published results with stated targets.
              </p>
            </div>
            <button
              onClick={() => onNavigate('performance')}
              className="text-xs font-medium text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              All 12 Sectors
            </button>
          </div>

          <div className="divide-y divide-[#EEF1F4]">
            {sectorHighlights.map((item) => (
              <div key={item.id} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-6">
                  <p className="text-sm font-medium text-[#101828]">{item.sector}</p>
                  <p className="text-xs text-[#667085] truncate">
                    {item.country} · {item.indicator}
                  </p>
                </div>
                <div className="sm:col-span-3">
                  <div className="h-1.5 w-full bg-[#EEF1F4]">
                    <div
                      className="h-full bg-[#1E3A5F]"
                      style={{ width: `${Math.min(100, item.progressPct ?? 0)}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-[#475569] mt-1">
                    {item.progressPct ?? 'N/A'}% of target
                  </p>
                </div>
                <div className="sm:col-span-3 sm:text-right text-xs">
                  <span
                    className={
                      item.verificationStatus === 'Verified'
                        ? 'text-[#166534] font-medium'
                        : item.verificationStatus === 'Pending Audit'
                        ? 'text-[#B45309] font-medium'
                        : 'text-[#475569] font-medium'
                    }
                  >
                    {item.verificationStatus}
                  </span>
                  <p className="text-[11px] text-[#667085]">{item.reportingPeriod}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Institutional Charter & Public Archive Card */}
        <div className="lg:col-span-5 bg-white border border-[#DDE3EA] flex flex-col justify-between overflow-hidden">
          <div className="h-48 bg-[#EEF1F4] relative">
            {!archiveImgError ? (
              <img
                src={ARCHIVE_IMG}
                alt="Public records archive and governance research library"
                referrerPolicy="no-referrer"
                onError={() => setArchiveImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#667085]">
                <Globe2 className="w-10 h-10 opacity-50" />
              </div>
            )}
          </div>

          <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-xs text-[#667085]">Institutional Safeguards &amp; Neutrality</p>
              <h3 className="text-xl font-serif font-medium text-[#101828]">
                Evidence Before Opinion. Verification Before Verdict.
              </h3>
              <p className="text-sm text-[#344054] leading-relaxed">
                GGLRR does not act as a political ranking tool, court, or government authority. Every dossier separates
                an officeholder’s personal legal mandate from broader institutional performance and keeps an open Right of Response.
              </p>
            </div>

            <div className="pt-4 border-t border-[#EEF1F4] space-y-2.5 text-xs text-[#344054]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1E3A5F] shrink-0 mt-0.5" />
                <span>Verified audit findings strictly separated from unverified submissions or AI indicators.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#1E3A5F] shrink-0 mt-0.5" />
                <span>Every published indicator cites its reporting period, responsible agency, and source record.</span>
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                onClick={() => onNavigate('oversight')}
                className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                Read Governance Charter &amp; Roadmap
              </button>
              <span aria-hidden="true" className="text-[#DDE3EA]">|</span>
              <button
                onClick={() => onNavigate('ai_assistant')}
                className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                Open AI Reporting Assistant
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
