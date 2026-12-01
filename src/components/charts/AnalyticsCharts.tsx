import React, { useState } from 'react';
import { DisasterIncident, DisasterType, SeverityLevel } from '../../types';
import { HazardIcon, formatCompactNumber } from '../common/StatusIndicators';

interface AnalyticsChartsProps {
  incidents: DisasterIncident[];
}

const SEVEN_DAY_SERIES = [
  { day: 'Nov 24', detected: 4, resolved: 3, avgRespMin: 24 },
  { day: 'Nov 25', detected: 6, resolved: 5, avgRespMin: 21 },
  { day: 'Nov 26', detected: 5, resolved: 4, avgRespMin: 19 },
  { day: 'Nov 27', detected: 7, resolved: 6, avgRespMin: 18 },
  { day: 'Nov 28', detected: 9, resolved: 7, avgRespMin: 16 },
  { day: 'Nov 29', detected: 11, resolved: 8, avgRespMin: 14 },
  { day: 'Nov 30', detected: 14, resolved: 10, avgRespMin: 12 },
];

export const ResponseTrendChart: React.FC = () => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 560;
  const height = 190;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const maxVal = 16;

  const getX = (i: number) => padL + (i / (SEVEN_DAY_SERIES.length - 1)) * innerW;
  const getY = (val: number) => padT + innerH - (val / maxVal) * innerH;

  const detectedLine = SEVEN_DAY_SERIES.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.detected).toFixed(1)}`
  ).join(' ');

  const detectedArea = `${detectedLine} L ${getX(SEVEN_DAY_SERIES.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const resolvedLine = SEVEN_DAY_SERIES.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.resolved).toFixed(1)}`
  ).join(' ');

  const activePoint = hoverIdx !== null ? SEVEN_DAY_SERIES[hoverIdx] : SEVEN_DAY_SERIES[SEVEN_DAY_SERIES.length - 1];

  return (
    <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100">7-Day Detection & Containment Cadence</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Daily hazard detections vs. contained or resolved operations
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-orange-500 inline-block" aria-hidden="true" />
            Detected ({activePoint.detected})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" aria-hidden="true" />
            Contained ({activePoint.resolved})
          </span>
          <span className="font-mono text-slate-400">{activePoint.day}</span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-48 overflow-visible"
          role="img"
          aria-label="7-Day Disaster Detection and Containment Chart"
        >
          <defs>
            <linearGradient id="tawareOrangeArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 4, 8, 12, 16].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#1E293B"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <path d={detectedArea} fill="url(#tawareOrangeArea)" />
          <path d={detectedLine} fill="none" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d={resolvedLine}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />

          {SEVEN_DAY_SERIES.map((pt, idx) => {
            const x = getX(idx);
            const yDet = getY(pt.detected);
            const yRes = getY(pt.resolved);
            const isHovered = hoverIdx === idx;
            return (
              <g
                key={pt.day}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x - innerW / 14}
                  y={padT}
                  width={innerW / 7}
                  height={innerH}
                  fill="transparent"
                />
                {isHovered && (
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={padT + innerH}
                    stroke="#334155"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={x}
                  cy={yDet}
                  r={isHovered ? 5 : 3.5}
                  fill="#F97316"
                  stroke="#070D19"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yRes}
                  r={isHovered ? 4.5 : 3}
                  fill="#38BDF8"
                  stroke="#070D19"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${isHovered ? 'fill-slate-100' : 'fill-slate-500'}`}
                >
                  {pt.day.replace('Nov ', 'N')}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const HazardDistributionChart: React.FC<AnalyticsChartsProps> = ({ incidents }) => {
  const types: DisasterType[] = ['Flood', 'Wildfire', 'Cyclone', 'Earthquake'];
  const summary = types.map((type) => {
    const items = incidents.filter((i) => i.type === type);
    const area = items.reduce((acc, i) => acc + i.affectedAreaKm2, 0);
    const pop = items.reduce((acc, i) => acc + i.affectedPopulation, 0);
    return { type, count: items.length, area, pop };
  });

  const maxCount = Math.max(1, ...summary.map((s) => s.count));

  const barColors: Record<DisasterType, string> = {
    Flood: 'bg-sky-400',
    Wildfire: 'bg-orange-500',
    Cyclone: 'bg-amber-400',
    Earthquake: 'bg-rose-400',
  };

  return (
    <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-100">Hazard Footprint by Category</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Incident volume, mapped area, and exposed population
        </p>
      </div>

      <div className="space-y-4">
        {summary.map((row) => (
          <div key={row.type} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-slate-200">
                <HazardIcon type={row.type} className="w-3.5 h-3.5" />
                <span>{row.type}</span>
              </span>
              <span className="text-slate-400 font-mono tabular-nums">
                {row.count} events · {row.area.toFixed(1)} km² · {formatCompactNumber(row.pop)} ppl
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColors[row.type]}`}
                style={{ width: `${Math.max(8, (row.count / maxCount) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Severity Exposure Strip */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Severity Allocation</span>
          <span className="font-mono tabular-nums">{incidents.length} total tracked</span>
        </div>
        <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-900 gap-0.5">
          {(['Critical', 'High', 'Moderate', 'Low'] as SeverityLevel[]).map((sev) => {
            const cnt = incidents.filter((i) => i.severity === sev).length;
            const pct = incidents.length > 0 ? (cnt / incidents.length) * 100 : 0;
            if (pct === 0) return null;
            const bg =
              sev === 'Critical'
                ? 'bg-rose-500'
                : sev === 'High'
                ? 'bg-orange-500'
                : sev === 'Moderate'
                ? 'bg-amber-400'
                : 'bg-slate-500';
            return <div key={sev} className={bg} style={{ width: `${pct}%` }} title={`${sev}: ${cnt}`} />;
          })}
        </div>
        <div className="grid grid-cols-4 gap-2 mt-2.5 text-[11px] font-mono tabular-nums text-slate-400">
          {(['Critical', 'High', 'Moderate', 'Low'] as SeverityLevel[]).map((sev) => {
            const cnt = incidents.filter((i) => i.severity === sev).length;
            return (
              <div key={sev} className="flex items-center justify-between">
                <span>{sev}</span>
                <span className="text-slate-200">{cnt}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
