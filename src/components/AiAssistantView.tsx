import { useState } from 'react';
import { FileText, Download, Loader2, AlertCircle, Printer } from 'lucide-react';
import { AI_SAMPLE_DATASETS } from '../data/seedData';
import { downloadFile, exportToWordDoc } from '../utils/exportUtils';

const MODES = [
  { id: 'summarize', label: 'Summarize Official Report', desc: 'Condense complex public reports into verified facts and stated caveats.' },
  { id: 'compare_targets', label: 'Compare Targets vs. Results', desc: 'Contrast official targets with published outcomes and external context.' },
  { id: 'missing_data', label: 'Identify Missing Data Gaps', desc: 'Flag missing baselines, audit citations, or delayed disclosures.' },
  { id: 'expenditure_patterns', label: 'Screen Expenditure Patterns', desc: 'Surface variance indicators for independent human audit review.' },
  { id: 'annual_report', label: 'Draft Annual Leadership Brief', desc: 'Prepare a neutral mandate, performance, and right-of-response brief.' },
  { id: 'translate_citizen', label: 'Translate / Citizen Explanation', desc: 'Rewrite technical reports into plain language in 8 languages.' },
  { id: 'country_summary', label: 'Country Governance Summary', desc: 'Synthesize oversight structures, priorities, and transparency gaps.' },
];

const LANGUAGES = [
  'English',
  'Français',
  'Kinyarwanda',
  'Kiswahili',
  'Español',
  'Português',
  'العربية',
  'Deutsch',
];

interface AiResult {
  mode: string;
  modeLabel: string;
  language: string;
  contextTitle: string;
  analysis: string;
  generatedAt: string;
  modelUsed: string;
  disclaimer: string;
}

export function AiAssistantView() {
  const [mode, setMode] = useState('summarize');
  const [language, setLanguage] = useState('English');
  const [contextTitle, setContextTitle] = useState(AI_SAMPLE_DATASETS[0].title);
  const [content, setContent] = useState(AI_SAMPLE_DATASETS[0].content);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult | null>(null);

  const handleLoadPreset = (presetId: string) => {
    const preset = AI_SAMPLE_DATASETS.find((p) => p.id === presetId);
    if (!preset) return;
    setContextTitle(preset.title);
    setContent(preset.content);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (content.trim().length < 15) {
      setError('Please enter at least 15 characters of report text or select a reference dataset.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          language,
          contextTitle: contextTitle.trim() || 'Public Governance Record',
          content: content.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || `Analysis request failed (HTTP ${response.status}).`);
        return;
      }

      setResult(data as AiResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Unable to reach reporting server: ${err.message}`
          : 'Unable to reach reporting server.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportWord = () => {
    if (!result) return;
    exportToWordDoc(
      result.contextTitle,
      `GGLRR AI-Assisted Analysis · ${result.modeLabel} · Language: ${result.language}`,
      [
        { heading: 'Analytical Brief', body: result.analysis },
        { heading: 'Mandatory Verification Disclaimer', body: result.disclaimer },
      ],
      `GGLRR_AI_Brief_${result.mode}.doc`
    );
  };

  const handleExportTxt = () => {
    if (!result) return;
    const text = `GLOBAL GOVERNMENT LEADERS RESPONSIBILITY REPORT (GGLRR)\n${result.contextTitle}\nMode: ${result.modeLabel} | Language: ${result.language} | Generated: ${result.generatedAt}\n\n${result.analysis}\n\nDISCLAIMER: ${result.disclaimer}\n`;
    downloadFile(text, `GGLRR_AI_Brief_${result.mode}.txt`, 'text/plain;charset=utf-8;');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-[#DDE3EA] pb-5">
        <p className="text-xs text-[#667085]">Module 10 · Neutral Analytical Synthesis</p>
        <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
          AI Government Reporting Assistant
        </h1>
        <p className="text-sm text-[#344054] mt-1 max-w-2xl">
          Summarize official filings, compare targets with published results, flag missing data gaps, screen expenditure variances, or translate briefs into citizen-friendly language.
        </p>
      </div>

      {/* Institutional Safeguard Notice */}
      <div className="bg-[#EEF3F8] border border-[#CBD5E1] px-5 py-3.5 text-xs text-[#1E3A5F] leading-relaxed">
        <strong>Analytical Indicator Policy:</strong> AI-generated findings are strictly analytical indicators and
        <strong> never</strong> constitute proof of misconduct, corruption, guilt, or incompetence. Human verification
        against official government gazettes and independent audit reports is required before publication.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Workbench */}
        <form onSubmit={handleAnalyze} className="lg:col-span-6 bg-white border border-[#DDE3EA] p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#344054]">Load Reference Dataset Preset</p>
            <div className="flex flex-wrap gap-1.5">
              {AI_SAMPLE_DATASETS.map((ds) => (
                <button
                  type="button"
                  key={ds.id}
                  onClick={() => handleLoadPreset(ds.id)}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer text-left ${
                    contextTitle === ds.title
                      ? 'border-[#1E3A5F] bg-[#EEF3F8] text-[#1E3A5F] font-medium'
                      : 'border-[#DDE3EA] bg-white text-[#475569] hover:bg-[#F6F7F9]'
                  }`}
                >
                  {ds.id === 'rwanda-fy26'
                    ? 'Rwanda FY26 Baseline'
                    : ds.id === 'eac-comparison'
                    ? 'Africa Fiscal Comparison'
                    : 'Parliament & Citizen Digest'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-[#344054]">Analysis Function</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs border border-[#DDE3EA] bg-white"
              >
                {MODES.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#344054]">Output Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs border border-[#DDE3EA] bg-white"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-xs text-[#667085]">
            {MODES.find((m) => m.id === mode)?.desc}
          </p>

          <label className="block">
            <span className="text-xs font-medium text-[#344054]">Report / Record Title</span>
            <input
              value={contextTitle}
              onChange={(e) => setContextTitle(e.target.value)}
              maxLength={180}
              className="mt-1 w-full px-3 py-2 text-xs border border-[#DDE3EA]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-medium text-[#344054]">Source Report Text or Dataset *</span>
              <span className="text-[11px] font-mono tabular-nums text-[#667085]">
                {content.length.toLocaleString()} / 24,000 chars
              </span>
            </div>
            <textarea
              required
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={24000}
              placeholder="Paste official report excerpts, budget tables, parliamentary transcripts, or policy commitments..."
              className="mt-1 w-full px-3 py-2.5 text-xs font-mono leading-relaxed border border-[#DDE3EA] bg-[#F6F7F9] focus:bg-white focus:outline-none focus:border-[#1E3A5F]"
            />
          </label>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Neutral Analysis...
              </>
            ) : (
              'Generate Governance Analysis'
            )}
          </button>
        </form>

        {/* Output Reader Panel */}
        <div className="lg:col-span-6 bg-white border border-[#DDE3EA] min-h-[520px] flex flex-col">
          <div className="p-5 border-b border-[#DDE3EA] flex flex-wrap items-center justify-between gap-3 bg-[#F6F7F9]">
            <div>
              <h2 className="text-sm font-semibold text-[#101828]">Generated Briefing Output</h2>
              <p className="text-[11px] text-[#667085]">
                {result
                  ? `${result.modeLabel} · ${result.language} · ${result.generatedAt.slice(0, 16).replace('T', ' ')} UTC`
                  : 'Submit source text to generate a structured brief'}
              </p>
            </div>
            {result && (
              <div className="flex gap-1.5 no-print">
                <button
                  onClick={handleExportWord}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#DDE3EA] bg-white hover:bg-[#F6F7F9] cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Word
                </button>
                <button
                  onClick={handleExportTxt}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#DDE3EA] bg-white hover:bg-[#F6F7F9] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Text
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#DDE3EA] bg-white hover:bg-[#F6F7F9] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
              </div>
            )}
          </div>

          <div className="p-6 flex-1">
            {loading ? (
              <div className="space-y-3 py-6">
                <div className="h-4 bg-[#EEF1F4] w-2/3" />
                <div className="h-3 bg-[#EEF1F4] w-full" />
                <div className="h-3 bg-[#EEF1F4] w-5/6" />
                <div className="h-3 bg-[#EEF1F4] w-11/12" />
                <div className="h-4 bg-[#EEF1F4] w-1/2 mt-6" />
                <div className="h-3 bg-[#EEF1F4] w-full" />
                <div className="h-3 bg-[#EEF1F4] w-4/5" />
              </div>
            ) : result ? (
              <div className="space-y-5">
                <div className="border-b border-[#EEF1F4] pb-3">
                  <p className="text-xs text-[#667085]">{result.modeLabel} · {result.language}</p>
                  <h3 className="text-lg font-serif font-medium text-[#101828] mt-1">{result.contextTitle}</h3>
                </div>
                <div className="text-sm leading-relaxed text-[#344054] whitespace-pre-wrap max-w-prose">
                  {result.analysis}
                </div>
                <div className="pt-4 border-t border-[#EEF1F4] text-[11px] text-[#667085]">
                  <strong>Verification Notice:</strong> {result.disclaimer}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-2 text-[#667085]">
                <FileText className="w-9 h-9 opacity-40" />
                <p className="text-sm font-medium text-[#344054]">No analytical brief generated yet</p>
                <p className="text-xs max-w-sm">
                  Select a governance preset or paste official document text, choose a function and output language, and click Generate Governance Analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
