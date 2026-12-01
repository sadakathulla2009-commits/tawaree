import React, { useMemo, useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActivityLogEntry } from '../../types';
import { formatRelativeTime } from '../common/StatusIndicators';

export const ActivityLogView: React.FC = () => {
  const { activityLog, resetDemoWorkspace } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ActivityLogEntry['category'] | 'All'>('All');
  const [resetSuccess, setResetSuccess] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activityLog.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) return false;
      if (
        q &&
        !entry.actorName.toLowerCase().includes(q) &&
        !entry.action.toLowerCase().includes(q) &&
        !entry.target.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activityLog, search, categoryFilter]);

  const handleExportCsv = () => {
    const header = 'Timestamp,Actor,Role,Category,Action,Target';
    const rows = filtered.map((e) =>
      [e.timestamp, e.actorName, e.actorRole, e.category, e.action, e.target]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taware-activity-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    resetDemoWorkspace();
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Platform Activity & Audit Trail</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Chronological record of authentication events, incident dispatches, imagery scans, and admin changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0D1627] border border-slate-700 hover:border-slate-600 text-xs font-medium text-slate-200 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Demo Dataset</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-xs font-medium text-white rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {resetSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs px-4 py-2.5 rounded-lg">
          Demonstration incidents, plans, imagery scans, and reports have been restored to their baseline state.
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter audit entries by operator, action, or target..."
            className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-[#070D19] p-1 rounded-lg border border-slate-800">
          {(['All', 'Auth', 'Incident', 'Response Plan', 'Imagery', 'Report', 'Admin'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-medium text-slate-400 bg-[#0A1120]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-3">Operator</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-4">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-400 whitespace-nowrap tabular-nums">
                    {formatRelativeTime(entry.timestamp)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="font-medium text-slate-100">{entry.actorName}</span>
                    <span className="text-slate-500 ml-1.5 font-mono">· {entry.actorRole}</span>
                  </td>
                  <td className="py-3 px-3 text-orange-400 whitespace-nowrap font-medium">
                    {entry.category}
                  </td>
                  <td className="py-3 px-3 text-slate-200">{entry.action}</td>
                  <td className="py-3 px-4 font-mono text-slate-400">{entry.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
