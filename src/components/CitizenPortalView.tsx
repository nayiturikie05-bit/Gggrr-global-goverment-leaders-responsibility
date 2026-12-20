import { useState } from 'react';
import { ShieldAlert, Search, CheckCircle2, Paperclip, MessageSquare } from 'lucide-react';
import { ALL_COUNTRIES } from '../data/seedData';
import type {
  CitizenReport,
  CitizenReportCategory,
  PublicConsultation,
} from '../types';
import { generateReferenceId } from '../utils/exportUtils';

interface CitizenPortalViewProps {
  reports: CitizenReport[];
  consultations: PublicConsultation[];
  onSubmitReport: (report: CitizenReport) => void;
  onAddConsultationComment: (
    consultationId: string,
    author: string,
    position: 'Support' | 'Conditional Support' | 'Concern / Revision',
    comment: string
  ) => void;
}

const CATEGORIES: CitizenReportCategory[] = [
  'Public Service Complaint',
  'Service Delivery Problem',
  'Suspected Corruption (Confidential)',
  'Government Improvement Suggestion',
];

export function CitizenPortalView({
  reports,
  consultations,
  onSubmitReport,
  onAddConsultationComment,
}: CitizenPortalViewProps) {
  const [subTab, setSubTab] = useState<'submit' | 'track' | 'consultations'>('submit');

  // Submit form state
  const [category, setCategory] = useState<CitizenReportCategory>('Service Delivery Problem');
  const [country, setCountry] = useState('Rwanda');
  const [location, setLocation] = useState('');
  const [institution, setInstitution] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<{ name: string; sizeKB: number; type: string }[]>([]);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Tracker state
  const [lookupQuery, setLookupQuery] = useState('');
  const [trackedRef, setTrackedRef] = useState<string>(reports[0]?.referenceId ?? '');

  // Consultation comment form state
  const [activeConsultationId, setActiveConsultationId] = useState<string>(consultations[0]?.id ?? '');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentPosition, setCommentPosition] = useState<'Support' | 'Conditional Support' | 'Concern / Revision'>('Support');
  const [commentText, setCommentText] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const mapped = files.slice(0, 5).map((f) => ({
      name: f.name,
      sizeKB: Math.max(1, Math.round(f.size / 1024)),
      type: f.type || 'application/octet-stream',
    }));
    setEvidenceFiles((prev) => [...prev, ...mapped].slice(0, 5));
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim() || !institution.trim()) return;

    const refId = generateReferenceId();
    const newReport: CitizenReport = {
      referenceId: refId,
      category,
      country,
      location: location.trim(),
      institution: institution.trim(),
      title: title.trim(),
      description: description.trim(),
      anonymous,
      reporterName: anonymous ? undefined : reporterName.trim() || 'Provided upon intake',
      reporterContact: anonymous ? undefined : reporterContact.trim() || undefined,
      evidenceFiles,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Received',
      classification: 'Unverified Submission',
      responses: [
        {
          id: `init-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          authorRole: 'GGLRR Intake Registry',
          message: anonymous
            ? 'Confidential anonymous submission recorded locally. Personal identifying fields were omitted to safeguard reporter privacy.'
            : 'Submission logged locally with tracking reference. Pending oversight verification.',
        },
      ],
    };

    onSubmitReport(newReport);
    setSubmittedRef(refId);
    setTrackedRef(refId);
    setTitle('');
    setDescription('');
    setLocation('');
    setInstitution('');
    setReporterName('');
    setReporterContact('');
    setEvidenceFiles([]);
  };

  const matchedReport = reports.find(
    (r) => r.referenceId.toLowerCase() === (lookupQuery.trim() || trackedRef).toLowerCase()
  );

  const handleConsultationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConsultationId || !commentText.trim()) return;
    onAddConsultationComment(
      activeConsultationId,
      commentAuthor.trim() || 'Anonymous Citizen Contributor',
      commentPosition,
      commentText.trim()
    );
    setCommentAuthor('');
    setCommentText('');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE3EA] pb-5">
        <div>
          <p className="text-xs text-[#667085]">Module 5 · Confidential Civic Channel</p>
          <h1 className="text-2xl lg:text-3xl font-medium text-[#101828] mt-1">
            Citizen Reporting &amp; Public Consultations
          </h1>
          <p className="text-sm text-[#344054] mt-1 max-w-2xl">
            Submit service delivery reports, confidential integrity concerns, or policy improvements. Every submission receives a tracking reference and remains labeled unverified until reviewed.
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF1F4] w-fit">
        {[
          { id: 'submit', label: 'Submit a Report' },
          { id: 'track', label: `Track Case (${reports.length})` },
          { id: 'consultations', label: `Public Consultations (${consultations.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              subTab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'submit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#DDE3EA] p-6 space-y-5">
            {submittedRef && (
              <div className="bg-[#EEF6F0] border border-[#BBF7D0] p-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#166534]">
                    <CheckCircle2 className="w-4 h-4" />
                    Report Logged in Your Local Session
                  </div>
                  <p className="text-xs text-[#166534]">
                    Tracking Reference: <strong className="font-mono">{submittedRef}</strong>. Save this code to follow oversight review and institutional responses.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setLookupQuery(submittedRef);
                    setSubTab('track');
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#166534] text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Track Case
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#344054]">Report Category *</span>
                  <select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value as CitizenReportCategory;
                      setCategory(val);
                      if (val === 'Suspected Corruption (Confidential)') setAnonymous(true);
                    }}
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white"
                  >
                    {CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#344054]">Country *</span>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white"
                  >
                    {ALL_COUNTRIES.filter((c) => c !== 'All Countries').map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#344054]">District / Municipality / Location *</span>
                  <input
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Nyarugenge District, Kigali"
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#344054]">Public Institution Concerned *</span>
                  <input
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g., Water Utility / Regional Clinic"
                    className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#344054]">Summary Subject *</span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Concise factual summary of the issue or recommendation"
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#344054]">Detailed Description *</span>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include dates, affected public service, factual observations, or constructive proposals. Do not post private medical records or unverified defamation."
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                />
              </label>

              {/* Evidence Metadata Attachment */}
              <div className="border border-dashed border-[#CBD5E1] bg-[#F6F7F9] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#344054] inline-flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" />
                    Supporting Evidence Metadata (optional, up to 5 files)
                  </span>
                  <label className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer">
                    Attach Document Reference
                    <input type="file" multiple className="sr-only" onChange={handleFileChange} />
                  </label>
                </div>
                <p className="text-[11px] text-[#667085]">
                  In this browser-local preview, only filename, type, and size are recorded (file contents are not uploaded off-device).
                </p>
                {evidenceFiles.length > 0 && (
                  <ul className="pt-2 space-y-1 text-xs text-[#344054]">
                    {evidenceFiles.map((f, idx) => (
                      <li key={idx} className="flex justify-between font-mono text-[11px]">
                        <span className="truncate">{f.name} ({f.sizeKB} KB)</span>
                        <button
                          type="button"
                          onClick={() => setEvidenceFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-[#991B1B] hover:underline ml-3 cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Anonymous Whistleblower Toggle */}
              <div className="pt-2 border-t border-[#EEF1F4] space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="mt-0.5 accent-[#1E3A5F]"
                  />
                  <span className="text-xs text-[#344054]">
                    <strong className="text-[#101828]">Submit Anonymously (Whistleblower Confidentiality Mode)</strong> —
                    Omits personal name and contact fields from the tracking record.
                  </span>
                </label>

                {!anonymous && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <label className="block">
                      <span className="text-xs text-[#475569]">Name / Organization</span>
                      <input
                        value={reporterName}
                        onChange={(e) => setReporterName(e.target.value)}
                        placeholder="Optional full name"
                        className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#475569]">Contact Email / Phone</span>
                      <input
                        value={reporterContact}
                        onChange={(e) => setReporterContact(e.target.value)}
                        placeholder="For resolution updates only"
                        className="mt-1 w-full px-3 py-2 border border-[#DDE3EA]"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors cursor-pointer"
                >
                  Submit &amp; Generate Tracking Number
                </button>
              </div>
            </form>
          </div>

          {/* Whistleblower Safeguards Sidebar */}
          <div className="lg:col-span-4 bg-white border border-[#DDE3EA] p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#1E3A5F]">
              <ShieldAlert className="w-4 h-4" />
              <h2 className="text-sm font-semibold text-[#101828]">Confidentiality &amp; Storage Notice</h2>
            </div>
            <ul className="space-y-3 text-xs leading-relaxed text-[#344054]">
              <li>
                <strong className="text-[#101828]">Local Session Persistence:</strong> Because cloud storage setup was declined for this workspace, submitted cases are stored locally in your browser via <span className="font-mono">localStorage</span> and remain available across reloads on this device.
              </li>
              <li>
                <strong className="text-[#101828]">No Automatic Accusations:</strong> Every citizen report is classified as an <em>Unverified Submission</em> until corroborated by independent oversight review and accompanied by a Right of Response where applicable.
              </li>
              <li>
                <strong className="text-[#101828]">Whistleblower Protection:</strong> When anonymous mode is enabled, no name or contact identifier is stored in the record.
              </li>
            </ul>
          </div>
        </div>
      )}

      {subTab === 'track' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#DDE3EA] divide-y divide-[#EEF1F4]">
            <div className="p-4 bg-[#F6F7F9] space-y-2">
              <label className="text-xs font-medium text-[#344054] block">Lookup by Reference Number</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="GGLRR-2026-..."
                  className="w-full pl-8 pr-3 py-2 text-xs font-mono border border-[#DDE3EA] bg-white"
                />
              </div>
            </div>

            {reports
              .filter((r) => !lookupQuery.trim() || r.referenceId.toLowerCase().includes(lookupQuery.trim().toLowerCase()))
              .map((r) => {
                const isActive = matchedReport?.referenceId === r.referenceId;
                return (
                  <button
                    key={r.referenceId}
                    onClick={() => {
                      setLookupQuery('');
                      setTrackedRef(r.referenceId);
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1 ${
                      isActive ? 'bg-[#EEF3F8]' : 'hover:bg-[#F6F7F9]'
                    }`}
                  >
                    <p className="font-mono text-[11px] text-[#1E3A5F] font-medium">
                      {r.referenceId} · {r.status}
                    </p>
                    <p className="text-sm font-medium text-[#101828]">{r.title}</p>
                    <p className="text-xs text-[#667085]">
                      {r.country} · {r.classification} · {r.submittedAt}
                    </p>
                  </button>
                );
              })}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DDE3EA] p-6">
            {matchedReport ? (
              <div className="space-y-5">
                <div className="border-b border-[#EEF1F4] pb-4 space-y-1.5">
                  <p className="font-mono text-xs text-[#1E3A5F]">
                    {matchedReport.referenceId} · {matchedReport.classification}
                  </p>
                  <h2 className="text-xl font-serif font-medium text-[#101828]">
                    {matchedReport.title}
                  </h2>
                  <p className="text-xs text-[#667085]">
                    {matchedReport.category} · {matchedReport.country} ({matchedReport.location}) · {matchedReport.institution}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#344054]">{matchedReport.description}</p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-3 border-y border-[#EEF1F4] text-xs">
                  <div>
                    <p className="text-[#667085]">Case Status</p>
                    <p className="font-medium text-[#101828] mt-0.5">{matchedReport.status}</p>
                  </div>
                  <div>
                    <p className="text-[#667085]">Identity Mode</p>
                    <p className="font-medium text-[#101828] mt-0.5">
                      {matchedReport.anonymous ? 'Anonymous (Protected)' : 'Attributed'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#667085]">Evidence References</p>
                    <p className="font-mono tabular-nums text-[#101828] mt-0.5">
                      {matchedReport.evidenceFiles.length} file(s)
                    </p>
                  </div>
                </div>

                {matchedReport.evidenceFiles.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <p className="font-medium text-[#475569]">Logged Attachments</p>
                    {matchedReport.evidenceFiles.map((f, i) => (
                      <p key={i} className="font-mono text-[11px] text-[#667085]">
                        {f.name} · {f.sizeKB} KB
                      </p>
                    ))}
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-semibold text-[#667085]">Case Review &amp; Response Timeline</h3>
                  <div className="space-y-3">
                    {matchedReport.responses.map((resp) => (
                      <div key={resp.id} className="bg-[#F6F7F9] border border-[#EEF1F4] p-3.5 text-xs space-y-1">
                        <p className="text-[#667085]">
                          <strong className="text-[#101828]">{resp.authorRole}</strong> · {resp.date}
                        </p>
                        <p className="text-[#344054] leading-relaxed">{resp.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#667085] py-8 text-center">
                No case matched that reference number. Check the code or select a submission from the list.
              </p>
            )}
          </div>
        </div>
      )}

      {subTab === 'consultations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {consultations.map((c) => (
              <div key={c.id} className="bg-white border border-[#DDE3EA] p-6 space-y-4">
                <div className="border-b border-[#EEF1F4] pb-3">
                  <p className="text-xs text-[#667085]">
                    {c.country} · {c.institution} · Closing {c.closingDate} ·{' '}
                    <span className="text-[#166534] font-medium">{c.status}</span>
                  </p>
                  <h3 className="text-lg font-serif font-medium text-[#101828] mt-1">{c.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#344054]">{c.summary}</p>
                <div className="space-y-2.5 pt-2 border-t border-[#EEF1F4]">
                  <p className="text-xs font-semibold text-[#667085] inline-flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Public Contributions ({c.comments.length})
                  </p>
                  {c.comments.map((cm) => (
                    <div key={cm.id} className="bg-[#F6F7F9] border border-[#EEF1F4] p-3 text-xs space-y-1">
                      <p className="text-[#667085]">
                        <strong className="text-[#101828]">{cm.author}</strong> · {cm.position} · {cm.date}
                      </p>
                      <p className="text-[#344054]">{cm.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DDE3EA] p-6 space-y-4">
            <h3 className="text-lg font-serif font-medium text-[#101828]">Add Public Consultation Comment</h3>
            <form onSubmit={handleConsultationSubmit} className="space-y-3 text-sm">
              <label className="block">
                <span className="text-xs text-[#475569]">Consultation Topic</span>
                <select
                  value={activeConsultationId}
                  onChange={(e) => setActiveConsultationId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white text-xs"
                >
                  {consultations.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-[#475569]">Position</span>
                <select
                  value={commentPosition}
                  onChange={(e) => setCommentPosition(e.target.value as typeof commentPosition)}
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] bg-white text-xs"
                >
                  <option value="Support">Support</option>
                  <option value="Conditional Support">Conditional Support</option>
                  <option value="Concern / Revision">Concern / Revision</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-[#475569]">Name / Organization (optional)</span>
                <input
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="Leave blank to post anonymously"
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] text-xs"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#475569]">Contribution *</span>
                <textarea
                  required
                  rows={4}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share constructive feedback, evidence, or language accessibility suggestions..."
                  className="mt-1 w-full px-3 py-2 border border-[#DDE3EA] text-xs"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] cursor-pointer"
              >
                Publish Contribution
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
