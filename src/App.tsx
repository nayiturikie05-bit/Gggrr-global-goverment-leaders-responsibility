import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Landmark,
  Wallet,
  MessageSquareText,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BUDGETS,
  INITIAL_CITIZEN_REPORTS,
  INITIAL_CONSULTATIONS,
  INITIAL_LEADERS,
  INITIAL_PARLIAMENTARY,
  INITIAL_PERFORMANCE_REPORTS,
  INITIAL_PROJECTS,
  INITIAL_RIGHT_OF_RESPONSE,
} from './data/seedData';
import type {
  AuditLogEntry,
  CitizenReport,
  CurrencyCode,
  NavView,
  PerformanceReport,
  PublicConsultation,
  RightOfResponseRecord,
  UserRole,
} from './types';
import { OverviewView } from './components/OverviewView';
import { DirectoryView } from './components/DirectoryView';
import { PerformanceView } from './components/PerformanceView';
import { BudgetProjectsView } from './components/BudgetProjectsView';
import { ParliamentView } from './components/ParliamentView';
import { CitizenPortalView } from './components/CitizenPortalView';
import { AiAssistantView } from './components/AiAssistantView';
import { AdminOversightView } from './components/AdminOversightView';

const STORAGE_KEYS = {
  performance: 'gglrr_performance_reports_v1',
  citizen: 'gglrr_citizen_reports_v1',
  consultations: 'gglrr_consultations_v1',
  ror: 'gglrr_right_of_response_v1',
  audit: 'gglrr_audit_logs_v1',
  currency: 'gglrr_currency_v1',
  role: 'gglrr_role_v1',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: NavView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Global Overview', icon: LayoutDashboard },
  { id: 'directory', label: 'Leaders Directory', icon: Users },
  { id: 'performance', label: 'Performance Sectors', icon: BarChart3 },
  { id: 'budgets', label: 'Budgets & Projects', icon: Wallet },
  { id: 'parliament', label: 'Parliamentary Record', icon: Landmark },
  { id: 'citizen', label: 'Citizen Reporting', icon: MessageSquareText },
  { id: 'ai_assistant', label: 'AI Reporting Assistant', icon: Sparkles },
  { id: 'oversight', label: 'Oversight & Exports', icon: ShieldCheck },
];

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('overview');
  const [directoryCountryPreset, setDirectoryCountryPreset] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStored<CurrencyCode>(STORAGE_KEYS.currency, 'USD')
  );
  const [currentRole, setCurrentRole] = useState<UserRole>(() =>
    readStored<UserRole>(STORAGE_KEYS.role, 'Public Citizen')
  );
  const [performanceReports, setPerformanceReports] = useState<PerformanceReport[]>(() =>
    readStored<PerformanceReport[]>(STORAGE_KEYS.performance, INITIAL_PERFORMANCE_REPORTS)
  );
  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>(() =>
    readStored<CitizenReport[]>(STORAGE_KEYS.citizen, INITIAL_CITIZEN_REPORTS)
  );
  const [consultations, setConsultations] = useState<PublicConsultation[]>(() =>
    readStored<PublicConsultation[]>(STORAGE_KEYS.consultations, INITIAL_CONSULTATIONS)
  );
  const [rightOfResponse, setRightOfResponse] = useState<RightOfResponseRecord[]>(() =>
    readStored<RightOfResponseRecord[]>(STORAGE_KEYS.ror, INITIAL_RIGHT_OF_RESPONSE)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStored<AuditLogEntry[]>(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS)
  );

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency)); } catch { /* ignore */ }
  }, [currency]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.role, JSON.stringify(currentRole)); } catch { /* ignore */ }
  }, [currentRole]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.performance, JSON.stringify(performanceReports)); } catch { /* ignore */ }
  }, [performanceReports]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.citizen, JSON.stringify(citizenReports)); } catch { /* ignore */ }
  }, [citizenReports]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.consultations, JSON.stringify(consultations)); } catch { /* ignore */ }
  }, [consultations]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.ror, JSON.stringify(rightOfResponse)); } catch { /* ignore */ }
  }, [rightOfResponse]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLogs)); } catch { /* ignore */ }
  }, [auditLogs]);

  const appendAudit = (action: string, target: string, details: string) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      actorRole: currentRole,
      action,
      target,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleNavigate = (view: NavView, preselectCountry?: string) => {
    setDirectoryCountryPreset(view === 'directory' ? preselectCountry : undefined);
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPerformanceReport = (report: PerformanceReport) => {
    setPerformanceReports((prev) => [report, ...prev]);
    appendAudit('Added Performance Filing', report.sector, `${report.country} — ${report.indicator}`);
    showToast('Performance indicator filing saved locally.');
  };

  const handleSubmitCitizenReport = (report: CitizenReport) => {
    setCitizenReports((prev) => [report, ...prev]);
    appendAudit(
      report.anonymous ? 'Anonymous Report Logged' : 'Citizen Report Logged',
      report.referenceId,
      `${report.country} · ${report.category}`
    );
    showToast(`Case logged with tracking code ${report.referenceId}.`);
  };

  const handleAddConsultationComment = (
    consultationId: string,
    author: string,
    position: 'Support' | 'Conditional Support' | 'Concern / Revision',
    comment: string
  ) => {
    setConsultations((prev) =>
      prev.map((c) =>
        c.id === consultationId
          ? {
              ...c,
              comments: [
                ...c.comments,
                {
                  id: `cm-${Date.now()}`,
                  author,
                  position,
                  comment,
                  date: new Date().toISOString().slice(0, 10),
                },
              ],
            }
          : c
      )
    );
    appendAudit('Consultation Contribution', consultationId, `Position logged: ${position}`);
    showToast('Public consultation comment published locally.');
  };

  const handleUpdateCitizenReport = (
    referenceId: string,
    status: CitizenReport['status'],
    classification: CitizenReport['classification'],
    responseMessage?: string
  ) => {
    setCitizenReports((prev) =>
      prev.map((r) => {
        if (r.referenceId !== referenceId) return r;
        const nextResponses = responseMessage
          ? [
              ...r.responses,
              {
                id: `resp-${Date.now()}`,
                date: new Date().toISOString().slice(0, 10),
                authorRole: currentRole,
                message: responseMessage,
              },
            ]
          : r.responses;
        return {
          ...r,
          status,
          classification,
          responses: nextResponses,
        };
      })
    );
    appendAudit('Updated Citizen Case', referenceId, `Status → ${status}; Classification → ${classification}`);
    showToast(`Updated ${referenceId} to ${status}.`);
  };

  const handleAddRightOfResponse = (entry: RightOfResponseRecord) => {
    setRightOfResponse((prev) => [entry, ...prev]);
    appendAudit('Right of Response Lodged', entry.relatedReportRef, `${entry.entityName} (${entry.status})`);
    showToast('Right of response statement recorded.');
  };

  const activeNavMeta = NAV_ITEMS.find((i) => i.id === activeView);

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-[#101828]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[248px] shrink-0 bg-white border-r border-[#DDE3EA] sticky top-0 h-screen no-print">
        <div className="px-6 h-16 flex items-center border-b border-[#EEF1F4]">
          <button
            onClick={() => handleNavigate('overview')}
            className="text-left cursor-pointer"
          >
            <span className="font-serif text-xl font-semibold tracking-tight text-[#1E3A5F]">
              GGLRR
            </span>
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto" aria-label="Primary modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium transition-colors text-left cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EEF3F8] text-[#1E3A5F]'
                    : 'text-[#475569] hover:bg-[#F6F7F9] hover:text-[#101828]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-[#EEF1F4] space-y-1 text-[11px] text-[#667085]">
          <p className="font-medium text-[#101828]">Rwanda Headquarters</p>
          <p>Founder: Nayituriki Emmanuel</p>
          <p className="pt-1 text-[#94A3B8]">Local session storage active</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#DDE3EA] flex flex-col">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#EEF1F4]">
              <span className="font-serif text-xl font-semibold text-[#1E3A5F]">GGLRR</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#475569] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium text-left cursor-pointer ${
                      isActive ? 'bg-[#EEF3F8] text-[#1E3A5F]' : 'text-[#344054] hover:bg-[#F6F7F9]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-5 border-t border-[#EEF1F4] text-xs text-[#667085]">
              <p className="font-medium text-[#101828]">Global HQ: Rwanda</p>
              <p>Founder: Nayituriki Emmanuel</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Single-Row Top Bar (Strict 3-Zone Contract) */}
        <header className="h-16 bg-white border-b border-[#DDE3EA] px-4 lg:px-8 flex items-center justify-between gap-8 sticky top-0 z-30 no-print">
          {/* Zone 1: Brand / Active Section */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-[#344054] hover:bg-[#F6F7F9] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="lg:hidden font-serif text-lg font-semibold text-[#1E3A5F] whitespace-nowrap shrink-0">
              GGLRR
            </span>
            <span className="hidden lg:inline text-sm font-medium text-[#344054] truncate">
              {activeNavMeta?.label ?? 'Global Overview'}
            </span>
          </div>

          {/* Zone 2: Concise single-line desktop links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#475569]">
            <button
              onClick={() => handleNavigate('directory')}
              className={`hover:text-[#101828] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'directory' ? 'text-[#1E3A5F] underline underline-offset-4' : ''
              }`}
            >
              Directory
            </button>
            <button
              onClick={() => handleNavigate('budgets')}
              className={`hover:text-[#101828] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'budgets' ? 'text-[#1E3A5F] underline underline-offset-4' : ''
              }`}
            >
              Budgets
            </button>
            <button
              onClick={() => handleNavigate('parliament')}
              className={`hover:text-[#101828] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'parliament' ? 'text-[#1E3A5F] underline underline-offset-4' : ''
              }`}
            >
              Parliament
            </button>
            <button
              onClick={() => handleNavigate('ai_assistant')}
              className={`hover:text-[#101828] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'ai_assistant' ? 'text-[#1E3A5F] underline underline-offset-4' : ''
              }`}
            >
              AI Reports
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              onClick={() => handleNavigate('citizen')}
              className="px-4 py-2 text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8">
          {activeView === 'overview' && (
            <OverviewView
              leaders={INITIAL_LEADERS}
              performanceReports={performanceReports}
              budgets={INITIAL_BUDGETS}
              citizenReports={citizenReports}
              currency={currency}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'directory' && (
            <DirectoryView
              leaders={INITIAL_LEADERS}
              currency={currency}
              initialCountry={directoryCountryPreset}
            />
          )}

          {activeView === 'performance' && (
            <PerformanceView
              reports={performanceReports}
              onAddReport={handleAddPerformanceReport}
            />
          )}

          {activeView === 'budgets' && (
            <BudgetProjectsView
              budgets={INITIAL_BUDGETS}
              projects={INITIAL_PROJECTS}
              currency={currency}
              onCurrencyChange={setCurrency}
            />
          )}

          {activeView === 'parliament' && (
            <ParliamentView records={INITIAL_PARLIAMENTARY} />
          )}

          {activeView === 'citizen' && (
            <CitizenPortalView
              reports={citizenReports}
              consultations={consultations}
              onSubmitReport={handleSubmitCitizenReport}
              onAddConsultationComment={handleAddConsultationComment}
            />
          )}

          {activeView === 'ai_assistant' && <AiAssistantView />}

          {activeView === 'oversight' && (
            <AdminOversightView
              currentRole={currentRole}
              onRoleChange={setCurrentRole}
              leaders={INITIAL_LEADERS}
              performanceReports={performanceReports}
              budgets={INITIAL_BUDGETS}
              projects={INITIAL_PROJECTS}
              citizenReports={citizenReports}
              rightOfResponse={rightOfResponse}
              auditLogs={auditLogs}
              currency={currency}
              onUpdateCitizenReport={handleUpdateCitizenReport}
              onAddRightOfResponse={handleAddRightOfResponse}
            />
          )}
        </main>

        {/* Quiet Institutional Footer */}
        <footer className="border-t border-[#DDE3EA] bg-white px-4 lg:px-8 py-5 text-xs text-[#667085] no-print">
          <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <p>
              Global Government Leaders Responsibility Report (GGLRR) · Founder: Nayituriki Emmanuel · Headquarters: Rwanda
            </p>
            <p>
              Independent, non-partisan accountability platform · Not a government authority or tribunal
            </p>
          </div>
        </footer>
      </div>

      {/* Transient Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#101828] text-white px-4 py-3 text-xs shadow-lg border border-[#344054] max-w-sm no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
