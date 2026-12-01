import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Layers,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Send,
  Shield,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DisasterIncident, DisasterType, IncidentStatus, SeverityLevel } from '../../types';
import {
  HazardIcon,
  IncidentStatusLabel,
  SeverityLabel,
  formatCompactNumber,
  formatRelativeTime,
} from '../common/StatusIndicators';

interface DisasterMapProps {
  selectedIncidentId?: string | null;
  onSelectIncident?: (id: string | null) => void;
  compact?: boolean;
}

const REFERENCE_CITIES = [
  { name: 'Aqaba', x: 254, y: 128 },
  { name: 'Al-Ula', x: 304, y: 188 },
  { name: 'Riyadh', x: 508, y: 240 },
  { name: 'Jubail', x: 598, y: 175 },
  { name: 'Dammam', x: 632, y: 204 },
  { name: 'Jeddah', x: 325, y: 300 },
  { name: 'Al-Soudah', x: 398, y: 388 },
  { name: 'Salalah', x: 695, y: 432 },
];

export const DisasterMap: React.FC<DisasterMapProps> = ({
  selectedIncidentId,
  onSelectIncident,
  compact = false,
}) => {
  const { incidents, currentUser, updateIncidentStatus, addIncidentNote } = useApp();

  const [typeFilter, setTypeFilter] = useState<DisasterType | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'All'>('All');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [showGrid, setShowGrid] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showUnits, setShowUnits] = useState(true);
  const [hoverCoords, setHoverCoords] = useState<{ lat: string; lon: string } | null>(null);

  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    incidents[0]?.id ?? null
  );
  const activeId = selectedIncidentId !== undefined ? selectedIncidentId : internalSelectedId;
  const setActiveId = (id: string | null) => {
    if (onSelectIncident) onSelectIncident(id);
    setInternalSelectedId(id);
  };

  const [noteInput, setNoteInput] = useState('');
  const [nextStatus, setNextStatus] = useState<IncidentStatus>('Responding');
  const [nextSeverity, setNextSeverity] = useState<SeverityLevel>('High');

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (typeFilter !== 'All' && inc.type !== typeFilter) return false;
      if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
      return true;
    });
  }, [incidents, typeFilter, statusFilter]);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === activeId) ?? filteredIncidents[0] ?? null,
    [incidents, activeId, filteredIncidents]
  );

  const canModifyIncident = currentUser?.role === 'Authority' || currentUser?.role === 'Admin';

  const handleSelectMarker = (inc: DisasterIncident) => {
    setActiveId(inc.id);
    setNextStatus(inc.status);
    setNextSeverity(inc.severity);
  };

  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-marker="true"]')) return;
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const lon = (29 + relX * 32).toFixed(3);
    const lat = (33 - relY * 21).toFixed(3);
    setHoverCoords({ lat, lon });

    if (dragging) {
      setPan({
        x: Math.max(-240, Math.min(240, e.clientX - dragOrigin.x)),
        y: Math.max(-160, Math.min(160, e.clientY - dragOrigin.y)),
      });
    }
  };

  const handleSvgMouseUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const markerColor = (type: DisasterType) => {
    switch (type) {
      case 'Flood':
        return '#38BDF8';
      case 'Wildfire':
        return '#F97316';
      case 'Cyclone':
        return '#FBBF24';
      case 'Earthquake':
        return '#FB7185';
    }
  };

  const handleStatusSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !canModifyIncident) return;
    updateIncidentStatus(selectedIncident.id, nextStatus, nextSeverity, noteInput);
    setNoteInput('');
  };

  const handleNoteOnly = () => {
    if (!selectedIncident || !noteInput.trim()) return;
    addIncidentNote(selectedIncident.id, noteInput);
    setNoteInput('');
  };

  return (
    <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col">
      {/* Map Controls Toolbar */}
      <div className="px-4 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-[#0A1120]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#070D19] p-1 rounded-lg border border-slate-800">
            {(['All', 'Flood', 'Wildfire', 'Cyclone', 'Earthquake'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typeFilter === t
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by incident status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'All')}
            className="bg-[#070D19] border border-slate-800 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-orange-500"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Responding">Responding</option>
            <option value="Contained">Contained</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Layer Toggles & Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <Layers className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setShowZones((v) => !v)}
              className={`px-2 py-1 rounded border text-xs transition-colors whitespace-nowrap cursor-pointer ${
                showZones
                  ? 'border-orange-500/50 bg-orange-500/10 text-orange-300'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Impact Zones
            </button>
            <button
              type="button"
              onClick={() => setShowUnits((v) => !v)}
              className={`px-2 py-1 rounded border text-xs transition-colors whitespace-nowrap cursor-pointer ${
                showUnits
                  ? 'border-sky-500/50 bg-sky-500/10 text-sky-300'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Units
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`px-2 py-1 rounded border text-xs transition-colors whitespace-nowrap cursor-pointer ${
                showGrid
                  ? 'border-slate-600 bg-slate-800/70 text-slate-200'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Grid
            </button>
          </div>

          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))))}
              className="p-1.5 rounded bg-[#070D19] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 cursor-pointer"
              aria-label="Zoom out map"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono text-slate-400 w-11 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
              className="p-1.5 rounded bg-[#070D19] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 cursor-pointer"
              aria-label="Zoom in map"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="p-1.5 rounded bg-[#070D19] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 cursor-pointer"
              aria-label="Reset map view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Tactical Vector Map + Selected Incident Drawer */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'xl:grid-cols-12'}`}>
        <div className={`${compact ? 'lg:col-span-7' : 'xl:col-span-8'} relative bg-[#060B15] min-h-[380px] lg:min-h-[460px] overflow-hidden`}>
          <svg
            viewBox="0 0 1000 560"
            onMouseDown={handleSvgMouseDown}
            onMouseMove={handleSvgMouseMove}
            onMouseUp={handleSvgMouseUp}
            onMouseLeave={handleSvgMouseUp}
            className={`w-full h-full select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            role="img"
            aria-label="Interactive regional disaster geographical map"
          >
            <defs>
              <radialGradient id="oceanDepth" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#0C1930" />
                <stop offset="100%" stopColor="#050A14" />
              </radialGradient>
              <pattern id="geoGrid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1E293B" strokeWidth="0.6" strokeOpacity="0.55" />
              </pattern>
            </defs>

            <rect width="1000" height="560" fill="url(#oceanDepth)" />

            <g
              transform={`translate(${500 + pan.x}, ${280 + pan.y}) scale(${zoom}) translate(-500, -280)`}
            >
              {/* Coordinate Grid */}
              {showGrid && <rect x="-200" y="-200" width="1400" height="960" fill="url(#geoGrid)" />}

              {/* Stylized Regional Landmasses: Levant, Arabian Peninsula, East Africa Horn & Gulf Coast */}
              {/* East Mediterranean / Levant / Anatolia */}
              <path
                d="M 80 0 L 420 0 L 460 65 L 550 95 L 620 120 L 660 155 L 705 185 L 670 218 L 620 205 L 590 175 L 535 168 L 495 150 L 385 110 L 300 95 L 245 125 L 228 165 L 185 170 L 140 120 L 80 110 Z"
                fill="#0F1C33"
                stroke="#1E3A5F"
                strokeWidth="1.2"
              />
              {/* Arabian Peninsula Core */}
              <path
                d="M 248 135 L 330 122 L 460 125 L 548 165 L 610 185 L 650 225 L 692 252 L 732 250 L 795 288 L 788 338 L 748 412 L 695 455 L 620 478 L 530 505 L 448 518 L 420 482 L 388 430 L 352 355 L 315 292 L 278 215 L 245 162 Z"
                fill="#111F38"
                stroke="#233B63"
                strokeWidth="1.4"
              />
              {/* North-East Africa / Red Sea West Coast */}
              <path
                d="M 0 115 L 145 122 L 195 168 L 222 185 L 258 265 L 312 365 L 368 465 L 395 560 L 0 560 Z"
                fill="#0D192E"
                stroke="#1E3A5F"
                strokeWidth="1.2"
              />
              {/* Topographic Escarpment & Wadi Contours */}
              <path
                d="M 300 190 Q 345 280 398 405 Q 430 465 480 485"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <path
                d="M 410 215 Q 505 245 595 205"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Cyclone Predicted Track Path */}
              <path
                d="M 850 495 Q 760 470 695 448 T 595 395"
                fill="none"
                stroke="#FBBF24"
                strokeOpacity="0.45"
                strokeWidth="1.8"
                strokeDasharray="5 5"
              />

              {/* Reference Cities */}
              {REFERENCE_CITIES.map((city) => (
                <g key={city.name} transform={`translate(${city.x}, ${city.y})`}>
                  <circle r="2.2" fill="#64748B" />
                  <text
                    x="6"
                    y="3"
                    className="fill-slate-500 text-[10px] font-sans"
                  >
                    {city.name}
                  </text>
                </g>
              ))}

              {/* Incident Markers & Impact Radii */}
              {filteredIncidents.map((inc) => {
                const color = markerColor(inc.type);
                const isSelected = selectedIncident?.id === inc.id;
                const radius = Math.min(48, Math.max(16, Math.sqrt(inc.affectedAreaKm2) * 5.2));
                return (
                  <g
                    key={inc.id}
                    transform={`translate(${inc.mapX}, ${inc.mapY})`}
                    onClick={() => handleSelectMarker(inc)}
                    data-marker="true"
                    className="cursor-pointer"
                  >
                    {showZones && (
                      <circle
                        r={radius}
                        fill={color}
                        fillOpacity={isSelected ? 0.2 : 0.1}
                        stroke={color}
                        strokeOpacity={isSelected ? 0.75 : 0.35}
                        strokeWidth={isSelected ? 1.5 : 1}
                        strokeDasharray={inc.status === 'Resolved' ? '3 3' : undefined}
                      />
                    )}

                    {/* Deployed Response Unit Satellites */}
                    {showUnits && inc.deployedUnits > 0 && inc.status !== 'Resolved' && (
                      <g>
                        <circle cx={-16} cy={12} r="3" fill="#38BDF8" stroke="#060B15" strokeWidth="1" />
                        <circle cx={17} cy={-10} r="3" fill="#38BDF8" stroke="#060B15" strokeWidth="1" />
                      </g>
                    )}

                    {isSelected && (
                      <circle
                        r="14"
                        fill="none"
                        stroke="#F97316"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                    )}

                    <circle
                      r={isSelected ? 7.5 : 6}
                      fill={color}
                      stroke="#060B15"
                      strokeWidth="2"
                    />

                    <text
                      x="11"
                      y="3"
                      className={`text-[10px] font-mono ${
                        isSelected ? 'fill-white font-semibold' : 'fill-slate-300'
                      }`}
                    >
                      {inc.id}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Bottom-left Legend & Live Cursor Coordinates */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="bg-[#070D19]/90 border border-slate-800 rounded-lg px-3 py-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-300 pointer-events-auto">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400" /> Flood
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-500" /> Wildfire
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Cyclone
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" /> Earthquake
              </span>
            </div>

            <div className="bg-[#070D19]/90 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-400 tabular-nums">
              {hoverCoords ? `${hoverCoords.lat}°N, ${hoverCoords.lon}°E` : '23.885°N, 45.079°E'}
            </div>
          </div>
        </div>

        {/* Tactical Detail Drawer */}
        <div className={`${compact ? 'lg:col-span-5' : 'xl:col-span-4'} border-t lg:border-t-0 lg:border-l border-slate-800/80 p-5 flex flex-col justify-between bg-[#0D1627]`}>
          {selectedIncident ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <span>{selectedIncident.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedIncident.region}</span>
                  </div>
                  <h4 className="text-base font-semibold text-white mt-1 leading-snug">
                    {selectedIncident.title}
                  </h4>
                </div>
                <HazardIcon type={selectedIncident.type} className="w-5 h-5 shrink-0 mt-0.5" />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs border-y border-slate-800/80 py-2.5">
                <SeverityLabel severity={selectedIncident.severity} />
                <IncidentStatusLabel status={selectedIncident.status} />
                <span className="text-slate-400 font-mono tabular-nums">
                  {selectedIncident.confidenceScore}% conf.
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selectedIncident.summary}</p>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-2.5">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3" aria-hidden="true" />
                    <span>Exposed</span>
                  </div>
                  <div className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                    {formatCompactNumber(selectedIncident.affectedPopulation)}
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-2.5">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Crosshair className="w-3 h-3" aria-hidden="true" />
                    <span>Footprint</span>
                  </div>
                  <div className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                    {selectedIncident.affectedAreaKm2} km²
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-2.5">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Shield className="w-3 h-3" aria-hidden="true" />
                    <span>Units</span>
                  </div>
                  <div className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                    {selectedIncident.deployedUnits} teams
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-hidden="true" />
                <span>
                  {selectedIncident.locationName} ({selectedIncident.latitude.toFixed(4)}°N,{' '}
                  {selectedIncident.longitude.toFixed(4)}°E)
                </span>
              </div>

              {canModifyIncident ? (
                <form onSubmit={handleStatusSave} className="pt-3 border-t border-slate-800/80 space-y-2.5">
                  <div className="text-xs font-medium text-slate-200">
                    Dispatch & Status Control
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Update incident status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value as IncidentStatus)}
                      className="bg-[#070D19] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-orange-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Responding">Responding</option>
                      <option value="Contained">Contained</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <select
                      aria-label="Update incident severity"
                      value={nextSeverity}
                      onChange={(e) => setNextSeverity(e.target.value as SeverityLevel)}
                      className="bg-[#070D19] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-orange-500"
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add tactical situation note..."
                      className="flex-1 bg-[#070D19] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Update
                    </button>
                  </div>
                </form>
              ) : (
                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="text-xs font-medium text-slate-200">Add Analyst Field Note</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Attach observation note..."
                      className="flex-1 bg-[#070D19] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={handleNoteOnly}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      Post
                    </button>
                  </div>
                </div>
              )}

              {selectedIncident.updates.length > 0 && (
                <div className="pt-2 space-y-1.5 max-h-28 overflow-y-auto">
                  {selectedIncident.updates.slice(0, 3).map((u) => (
                    <div key={u.id} className="text-[11px] bg-[#070D19] border border-slate-800/60 rounded-lg px-2.5 py-1.5">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-medium text-slate-300">{u.authorName}</span>
                        <span className="font-mono">{formatRelativeTime(u.timestamp)}</span>
                      </div>
                      <p className="text-slate-300 mt-0.5">{u.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-400 py-8 text-center">
              No incidents match the selected map filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
