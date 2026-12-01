import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DisasterIncident,
  DisasterType,
  IncidentStatus,
  SeverityLevel,
} from '../../types';
import {
  HazardIcon,
  IncidentStatusLabel,
  SeverityLabel,
  formatCompactNumber,
  formatRelativeTime,
} from '../common/StatusIndicators';

interface IncidentsViewProps {
  onFocusOnMap?: (incidentId: string) => void;
}

const REGION_MAP_COORDS: Record<string, { lat: number; lon: number; mapX: number; mapY: number }> = {
  'Makkah Province': { lat: 21.4858, lon: 39.1925, mapX: 332, mapY: 318 },
  'Asir Highlands': { lat: 18.2681, lon: 42.3712, mapX: 398, mapY: 406 },
  'Dhofar Coastline': { lat: 17.0151, lon: 54.0924, mapX: 695, mapY: 448 },
  'Northern Red Sea Rift': { lat: 29.5321, lon: 35.0063, mapX: 254, mapY: 148 },
  'Riyadh Province': { lat: 24.6333, lon: 46.7167, mapX: 508, mapY: 256 },
  'Eastern Province': { lat: 27.0112, lon: 49.6583, mapX: 598, mapY: 192 },
};

export const IncidentsView: React.FC<IncidentsViewProps> = ({ onFocusOnMap }) => {
  const { incidents, currentUser, addIncident, updateIncidentStatus, addIncidentNote } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<DisasterType | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id ?? '');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [noteText, setNoteText] = useState('');

  // Create alert form
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<DisasterType>('Flood');
  const [newSeverity, setNewSeverity] = useState<SeverityLevel>('High');
  const [newRegion, setNewRegion] = useState<string>('Makkah Province');
  const [newLocation, setNewLocation] = useState('');
  const [newPop, setNewPop] = useState('3500');
  const [newArea, setNewArea] = useState('12.5');
  const [newUnits, setNewUnits] = useState('6');
  const [newSummary, setNewSummary] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (typeFilter !== 'All' && inc.type !== typeFilter) return false;
      if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
      if (
        q &&
        !inc.title.toLowerCase().includes(q) &&
        !inc.locationName.toLowerCase().includes(q) &&
        !inc.id.toLowerCase().includes(q) &&
        !inc.region.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [incidents, search, typeFilter, statusFilter]);

  const selectedIncident: DisasterIncident | null =
    incidents.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const canManage = currentUser?.role === 'Authority' || currentUser?.role === 'Admin';

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim() || !currentUser) return;
    const baseCoords = REGION_MAP_COORDS[newRegion] ?? {
      lat: 24.5,
      lon: 45.2,
      mapX: 480,
      mapY: 270,
    };
    const jitterX = Math.round((Math.random() - 0.5) * 32);
    const jitterY = Math.round((Math.random() - 0.5) * 26);

    const created = addIncident({
      title: newTitle.trim(),
      type: newType,
      severity: newSeverity,
      status: 'Active',
      locationName: newLocation.trim(),
      region: newRegion,
      latitude: Number((baseCoords.lat + (Math.random() - 0.5) * 0.4).toFixed(4)),
      longitude: Number((baseCoords.lon + (Math.random() - 0.5) * 0.4).toFixed(4)),
      mapX: baseCoords.mapX + jitterX,
      mapY: baseCoords.mapY + jitterY,
      affectedPopulation: Math.max(0, Number(newPop) || 1000),
      affectedAreaKm2: Math.max(0.5, Number(newArea) || 5),
      deployedUnits: Math.max(0, Number(newUnits) || 2),
      confidenceScore: 93,
      reportedBy: currentUser.name,
      summary:
        newSummary.trim() ||
        `Field alert logged for ${newLocation.trim()} requiring multi-agency situational verification.`,
    });

    setSelectedId(created.id);
    setShowCreateModal(false);
    setNewTitle('');
    setNewLocation('');
    setNewSummary('');
  };

  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !noteText.trim()) return;
    addIncidentNote(selectedIncident.id, noteText);
    setNoteText('');
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Disaster Alerts & Incident Tracking</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Monitor active flood, wildfire, cyclone, and seismic operations across regional sectors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Disaster Alert</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by incident ID, title, or region..."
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
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === t ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter incidents by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'All')}
            className="bg-[#070D19] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Responding">Responding</option>
            <option value="Contained">Contained</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Main Table + Detail Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-300">No incidents match your current filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('All');
                  setStatusFilter('All');
                }}
                className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 text-[11px] font-medium text-slate-400 bg-[#0A1120]">
                    <th className="py-2.5 px-4">Incident</th>
                    <th className="py-2.5 px-3">Hazard</th>
                    <th className="py-2.5 px-3">Severity</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Exposed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filtered.map((inc) => {
                    const isSelected = selectedIncident?.id === inc.id;
                    return (
                      <tr
                        key={inc.id}
                        onClick={() => setSelectedId(inc.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-orange-500/10' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="font-mono text-[11px] text-slate-400">{inc.id}</div>
                          <div className="font-medium text-slate-100 mt-0.5 line-clamp-1">
                            {inc.title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {inc.locationName} · {inc.region}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-slate-200">
                            <HazardIcon type={inc.type} className="w-3.5 h-3.5" />
                            <span>{inc.type}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <SeverityLabel severity={inc.severity} />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <IncidentStatusLabel status={inc.status} />
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                          {formatCompactNumber(inc.affectedPopulation)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Incident Inspector */}
        <div className="xl:col-span-5 bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 space-y-5">
          {selectedIncident ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-slate-400">
                    {selectedIncident.id} · Updated {formatRelativeTime(selectedIncident.updatedAt)}
                  </div>
                  <h3 className="text-lg font-semibold text-white mt-1">
                    {selectedIncident.title}
                  </h3>
                </div>
                {onFocusOnMap && (
                  <button
                    type="button"
                    onClick={() => onFocusOnMap(selectedIncident.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#070D19] border border-slate-700 hover:border-orange-500 text-xs text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    <span>Focus on Map</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs py-2.5 border-y border-slate-800/80">
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <HazardIcon type={selectedIncident.type} className="w-3.5 h-3.5" />
                  {selectedIncident.type}
                </span>
                <SeverityLabel severity={selectedIncident.severity} />
                <IncidentStatusLabel status={selectedIncident.status} />
                <span className="font-mono text-slate-400 tabular-nums">
                  {selectedIncident.affectedAreaKm2} km²
                </span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{selectedIncident.summary}</p>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Population</div>
                  <div className="font-mono text-base font-semibold text-white mt-1 tabular-nums">
                    {formatCompactNumber(selectedIncident.affectedPopulation)}
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Deployed Units</div>
                  <div className="font-mono text-base font-semibold text-white mt-1 tabular-nums">
                    {selectedIncident.deployedUnits}
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Confidence</div>
                  <div className="font-mono text-base font-semibold text-white mt-1 tabular-nums">
                    {selectedIncident.confidenceScore}%
                  </div>
                </div>
              </div>

              {canManage && (
                <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                  <div className="text-xs font-medium text-slate-200">Update Operational Status</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Active', 'Responding', 'Contained', 'Resolved'] as IncidentStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateIncidentStatus(selectedIncident.id, st)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            selectedIncident.status === st
                              ? 'bg-orange-500 border-orange-500 text-white'
                              : 'bg-[#070D19] border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Field Log Updates */}
              <div className="pt-3 border-t border-slate-800/80 space-y-3">
                <div className="text-xs font-medium text-slate-200">
                  Field Situation Log ({selectedIncident.updates.length})
                </div>
                <form onSubmit={handlePostNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Record tactical update or ground verification..."
                    className="flex-1 bg-[#070D19] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Log</span>
                  </button>
                </form>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedIncident.updates.length === 0 ? (
                    <p className="text-xs text-slate-500">No field notes recorded yet.</p>
                  ) : (
                    selectedIncident.updates.map((upd) => (
                      <div
                        key={upd.id}
                        className="bg-[#070D19] border border-slate-800/70 rounded-lg p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between text-slate-400">
                          <span className="font-medium text-slate-200">
                            {upd.authorName} · {upd.authorRole}
                          </span>
                          <span className="font-mono text-[11px]">
                            {formatRelativeTime(upd.timestamp)}
                          </span>
                        </div>
                        <p className="text-slate-300 mt-1">{upd.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400">Select an incident row to inspect details.</p>
          )}
        </div>
      </div>

      {/* Create Alert Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0D1627] border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Issue New Disaster Alert</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Alert Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Northern Wadi Flash Flood Surge"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Hazard Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as DisasterType)}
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
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as SeverityLevel)}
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
                  <select
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    {Object.keys(REGION_MAP_COORDS).map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Specific Location</label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g., Sector 7 Port Causeway"
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Exposed Pop.</label>
                  <input
                    type="number"
                    min="0"
                    value={newPop}
                    onChange={(e) => setNewPop(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Area (km²)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Response Units</label>
                  <input
                    type="number"
                    min="0"
                    value={newUnits}
                    onChange={(e) => setNewUnits(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Operational Summary</label>
                <textarea
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Describe hazard conditions and immediate impact..."
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
                >
                  Publish Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
