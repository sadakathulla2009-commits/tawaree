import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DisasterReport, DisasterType, ReportStatus, SeverityLevel } from '../../types';
import {
  HazardIcon,
  ReportStatusLabel,
  SeverityLabel,
  formatCompactNumber,
  formatRelativeTime,
} from '../common/StatusIndicators';

export const ReportsCenterView: React.FC = () => {
  const { reports, incidents, currentUser, addReport, updateReportStatus, deleteReport } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<DisasterType | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id ?? '');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form state
  const [title, setTitle] = useState('');
  const [disasterType, setDisasterType] = useState<DisasterType>('Flood');
  const [severity, setSeverity] = useState<SeverityLevel>('High');
  const [region, setRegion] = useState('Makkah Province');
  const [pop, setPop] = useState('4200');
  const [area, setArea] = useState('14.8');
  const [summary, setSummary] = useState('');
  const [recsText, setRecsText] = useState(
    'Maintain perimeter monitoring\nCoordinate municipal pumping & medical standby'
  );
  const [linkedIncidentId, setLinkedIncidentId] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter !== 'All' && r.disasterType !== typeFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.id.toLowerCase().includes(q) &&
        !r.region.toLowerCase().includes(q) &&
        !r.authorName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reports, search, typeFilter, statusFilter]);

  const activeReport: DisasterReport | null =
    reports.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  const canVerify = currentUser?.role === 'Authority' || currentUser?.role === 'Admin';
  const canDelete = currentUser?.role === 'Admin';

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !currentUser) return;
    const recs = recsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = addReport({
      title: title.trim(),
      disasterType,
      severity,
      status: currentUser.role === 'Authority' ? 'Verified' : 'Published',
      region: region.trim(),
      authorName: currentUser.name,
      authorRole: currentUser.role,
      affectedPopulation: Math.max(0, Number(pop) || 0),
      estimatedAreaKm2: Math.max(0.1, Number(area) || 1),
      summary: summary.trim(),
      recommendations: recs.length > 0 ? recs : ['Continue geospatial observation.'],
      linkedIncidentId: linkedIncidentId || undefined,
    });

    setSelectedId(created.id);
    setShowCreateModal(false);
    setTitle('');
    setSummary('');
  };

  const handleDownloadBrief = (report: DisasterReport) => {
    const content = [
      `TAWARE AI (طوارئ) — DISASTER INTELLIGENCE BRIEF`,
      `================================================`,
      `Report ID:     ${report.id}`,
      `Title:         ${report.title}`,
      `Hazard Type:   ${report.disasterType}`,
      `Severity:      ${report.severity}`,
      `Status:        ${report.status}`,
      `Region:        ${report.region}`,
      `Author:        ${report.authorName} (${report.authorRole})`,
      `Created:       ${report.createdAt}`,
      `Exposed Pop.:  ${formatCompactNumber(report.affectedPopulation)}`,
      `Area Impacted: ${report.estimatedAreaKm2} km²`,
      report.linkedIncidentId ? `Incident Ref:  ${report.linkedIncidentId}` : null,
      ``,
      `EXECUTIVE SUMMARY`,
      `-----------------`,
      report.summary,
      ``,
      `RECOMMENDED ACTIONS`,
      `-------------------`,
      ...report.recommendations.map((rec, i) => `${i + 1}. ${rec}`),
    ]
      .filter((line) => line !== null)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.id.toLowerCase()}-taware-brief.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Intelligence & Situation Reports</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Structured hazard assessments, field verification briefs, and downloadable operational records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Report</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reports by ID, title, region, or author..."
            className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#070D19] p-1 rounded-lg border border-slate-800">
            {(['All', 'Flood', 'Wildfire', 'Cyclone', 'Earthquake'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  typeFilter === t ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter reports by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'All')}
            className="bg-[#070D19] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
          >
            <option value="All">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Published">Published</option>
            <option value="Under Review">Under Review</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Report List + Reader */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-8 text-center text-sm text-slate-400">
              No reports match your search criteria.
            </div>
          ) : (
            filtered.map((rep) => {
              const isSelected = activeReport?.id === rep.id;
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => setSelectedId(rep.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/60'
                      : 'bg-[#0D1627] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>{rep.id}</span>
                    <span>{formatRelativeTime(rep.createdAt)}</span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-1 line-clamp-2">
                    {rep.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <HazardIcon type={rep.disasterType} className="w-3.5 h-3.5" />
                      {rep.disasterType}
                    </span>
                    <SeverityLabel severity={rep.severity} />
                    <ReportStatusLabel status={rep.status} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detail Viewer */}
        <div className="xl:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 space-y-5">
          {activeReport ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <FileText className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                    <span>{activeReport.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeReport.region}</span>
                    {activeReport.linkedIncidentId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-orange-400">{activeReport.linkedIncidentId}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl font-semibold text-white mt-1.5">{activeReport.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Prepared by {activeReport.authorName} ({activeReport.authorRole}) ·{' '}
                    {formatRelativeTime(activeReport.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadBrief(activeReport)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#070D19] border border-slate-700 hover:border-orange-500 text-xs font-medium text-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-orange-400" />
                    <span>Export Brief</span>
                  </button>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteReport(activeReport.id)}
                      className="p-1.5 bg-[#070D19] border border-slate-800 hover:border-rose-500/60 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                      aria-label="Delete report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs py-3 border-y border-slate-800/80">
                <div>
                  <div className="text-slate-400">Hazard</div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-slate-100 font-medium">
                    <HazardIcon type={activeReport.disasterType} className="w-3.5 h-3.5" />
                    {activeReport.disasterType}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Severity</div>
                  <div className="mt-1">
                    <SeverityLabel severity={activeReport.severity} />
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Exposed Pop.</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {formatCompactNumber(activeReport.affectedPopulation)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Mapped Area</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {activeReport.estimatedAreaKm2} km²
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300">Executive Summary</h4>
                <p className="text-sm text-slate-200 leading-relaxed">{activeReport.summary}</p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300">Recommended Actions</h4>
                <ul className="space-y-2">
                  {activeReport.recommendations.map((rec, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-300 bg-[#070D19] border border-slate-800/70 rounded-lg px-3 py-2"
                    >
                      <span className="font-mono text-xs text-orange-400 mt-0.5">
                        0{i + 1}.
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {canVerify && (
                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <span>Verification Status:</span>
                    <ReportStatusLabel status={activeReport.status} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Verified', 'Under Review', 'Published', 'Archived'] as ReportStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateReportStatus(activeReport.id, st)}
                          className={`px-2.5 py-1 text-xs rounded-md border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                            activeReport.status === st
                              ? 'bg-orange-500 border-orange-500 text-white'
                              : 'bg-[#070D19] border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {st === 'Verified' && <CheckCircle2 className="w-3 h-3" />}
                          <span>{st}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-400 py-10 text-center">
              Select a report from the list to read its full assessment.
            </p>
          )}
        </div>
      </div>

      {/* Generate Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0D1627] border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Generate Assessment Report</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Report Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Coastal Surge Damage Assessment — Sector 4"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Hazard Type</label>
                  <select
                    value={disasterType}
                    onChange={(e) => setDisasterType(e.target.value as DisasterType)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Flood">Flood</option>
                    <option value="Wildfire">Wildfire</option>
                    <option value="Cyclone">Cyclone</option>
                    <option value="Earthquake">Earthquake</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Region</label>
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Link Incident (Optional)</label>
                  <select
                    value={linkedIncidentId}
                    onChange={(e) => setLinkedIncidentId(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="">None</option>
                    {incidents.map((inc) => (
                      <option key={inc.id} value={inc.id}>
                        {inc.id} · {inc.type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Affected Population</label>
                  <input
                    type="number"
                    min="0"
                    value={pop}
                    onChange={(e) => setPop(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Estimated Area (km²)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Executive Summary</label>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Summarize findings, impact boundaries, and immediate risks..."
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Recommendations (one per line)
                </label>
                <textarea
                  rows={2}
                  value={recsText}
                  onChange={(e) => setRecsText(e.target.value)}
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
                >
                  Publish Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
