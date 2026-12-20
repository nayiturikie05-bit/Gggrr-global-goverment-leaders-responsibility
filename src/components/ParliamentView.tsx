import { useMemo, useState } from 'react';
import { Download, Landmark } from 'lucide-react';
import { ALL_COUNTRIES } from '../data/seedData';
import type { ParliamentaryRecord } from '../types';
import { exportToCSV } from '../utils/exportUtils';

interface ParliamentViewProps {
  records: ParliamentaryRecord[];
}

const CHAMBER_IMG = '/src/assets/images/report_parliament_chamber_1797806024921.jpg';

export function ParliamentView({ records }: ParliamentViewProps) {
  const [countryFilter, setCountryFilter] = useState('All Countries');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [imgError, setImgError] = useState(false);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (countryFilter !== 'All Countries' && r.country !== countryFilter) return false;
      if (typeFilter !== 'All Types' && r.type !== typeFilter) return false;
      return true;
    });
  }, [records, countryFilter, typeFilter]);

  const handleExport = () => {
    exportToCSV(
      ['Reference', 'Country', 'Chamber', 'Type', 'Title', 'Sponsor', 'Office Type', 'Status', 'Date', 'Attendance', 'Voting Record', 'Source'],
      filtered.map((r) => [
        r.referenceCode,
        r.country,
        r.chamber,
        r.type,
        r.title,
        r.sponsor,
        r.officeType,
        r.status,
        r.date,
        r.attendanceSummary,
        r.votingRecord,
        r.source,
      ]),
      'GGLRR_Parliamentary_Responsibility.csv'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Feature Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE3EA] items-stretch overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-[#667085]">Module 9 · Legislative Accountability</p>
            <h1 className="text-2xl lg:text-3xl font-medium text-[#101828]">
              Parliamentary Responsibility &amp; Oversight
            </h1>
            <p className="text-sm leading-relaxed text-[#344054] max-w-2xl">
              Documents published attendance figures, public bills, committee inquiries, ministerial questions,
              and voting records while respecting chamber rules and the distinction between elected and appointed offices.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#667085] pt-2 border-t border-[#EEF1F4]">
            <span>{records.length} indexed records</span>
            <span aria-hidden="true">·</span>
            <span>Elected &amp; Appointed office distinction enforced</span>
            <span aria-hidden="true">·</span>
            <button onClick={handleExport} className="inline-flex items-center gap-1.5 text-[#1E3A5F] font-medium hover:underline cursor-pointer">
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 h-52 lg:h-auto bg-[#EEF1F4] relative">
          {!imgError ? (
            <img
              src={CHAMBER_IMG}
              alt="Modern parliamentary assembly chamber with curved timber desks and natural skylights"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#667085]">
              <Landmark className="w-10 h-10 opacity-50" />
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-white border border-[#DDE3EA] p-4">
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter parliamentary records by country"
          className="px-3 py-2 text-xs border border-[#DDE3EA] bg-white"
        >
          {ALL_COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <div className="flex flex-wrap gap-1 p-1 bg-[#F6F7F9]">
          {['All Types', 'Public Bill', 'Committee Inquiry', 'Ministerial Question', 'Audit Report'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                typeFilter === t ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white border border-[#DDE3EA] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[920px]">
          <thead>
            <tr className="bg-[#F6F7F9] text-[#667085] border-b border-[#DDE3EA]">
              <th className="py-3 px-4 font-medium">Reference &amp; Matter</th>
              <th className="py-3 px-4 font-medium">Chamber &amp; Country</th>
              <th className="py-3 px-4 font-medium">Sponsor &amp; Office Type</th>
              <th className="py-3 px-4 font-medium">Attendance &amp; Voting Record</th>
              <th className="py-3 px-4 font-medium text-right">Status &amp; Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1F4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#667085]">
                  No parliamentary records match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F6F7F9]/70 align-top">
                  <td className="py-3.5 px-4 max-w-[300px]">
                    <p className="font-mono text-[11px] text-[#667085]">
                      {r.referenceCode} · {r.type}
                    </p>
                    <p className="font-semibold text-[#101828] mt-0.5">{r.title}</p>
                    <p className="text-[11px] text-[#667085] mt-1">Source: {r.source}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-[#101828]">{r.chamber}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{r.country}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-[#101828]">{r.sponsor}</p>
                    <p className="text-[11px] text-[#475569] mt-0.5">{r.officeType} Office</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[240px]">
                    <p className="text-[#344054]">{r.attendanceSummary}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{r.votingRecord}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <p
                      className={`font-medium ${
                        r.status === 'Enacted' || r.status === 'Response Published'
                          ? 'text-[#166534]'
                          : 'text-[#1E3A5F]'
                      }`}
                    >
                      {r.status}
                    </p>
                    <p className="font-mono text-[11px] text-[#667085] mt-0.5">{r.date}</p>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
