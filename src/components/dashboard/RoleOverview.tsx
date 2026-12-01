import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  FileText,
  Map as MapIcon,
  Radar,
  Shield,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardSection } from '../../types';
import { HazardDistributionChart, ResponseTrendChart } from '../charts/AnalyticsCharts';
import {
  HazardIcon,
  IncidentStatusLabel,
  SeverityLabel,
  formatCompactNumber,
  formatRelativeTime,
} from '../common/StatusIndicators';
import { DisasterMap } from '../map/DisasterMap';

interface RoleOverviewProps {
  onNavigate: (section: DashboardSection, focusIncidentId?: string) => void;
}

export const RoleOverview: React.FC<RoleOverviewProps> = ({ onNavigate }) => {
  const { currentUser, users, incidents, plans, analyses, reports, activityLog } = useApp();

  if (!currentUser) return null;

  const activeIncidents = incidents.filter(
    (i) => i.status === 'Active' || i.status === 'Responding'
  );
  const totalUnits = activeIncidents.reduce((sum, i) => sum + i.deployedUnits, 0);
  const totalExposed = activeIncidents.reduce((sum, i) => sum + i.affectedPopulation, 0);
  const activePlans = plans.filter((p) => p.status === 'Active');
  const avgConfidence =
    analyses.length > 0
      ? Math.round(analyses.reduce((sum, a) => sum + a.confidence, 0) / analyses.length)
      : 0;

  const kpis =
    currentUser.role === 'Admin'
      ? [
          {
            label: 'Active Incidents',
            value: String(activeIncidents.length),
            detail: `${incidents.length} total logged`,
            icon: AlertTriangle,
            target: 'incidents' as DashboardSection,
          },
          {
            label: 'Registered Operators',
            value: String(users.length),
            detail: `${users.filter((u) => u.status === 'Active').length} active accounts`,
            icon: Users,
            target: 'users' as DashboardSection,
          },
          {
            label: 'Intelligence Reports',
            value: String(reports.length),
            detail: `${reports.filter((r) => r.status === 'Verified').length} verified`,
            icon: FileText,
            target: 'reports' as DashboardSection,
          },
          {
            label: 'Audit Events Logged',
            value: String(activityLog.length),
            detail: 'Real-time local trail',
            icon: Activity,
            target: 'activity' as DashboardSection,
          },
        ]
      : currentUser.role === 'Authority'
      ? [
          {
            label: 'Active & Responding',
            value: String(activeIncidents.length),
            detail: `${activeIncidents.filter((i) => i.severity === 'Critical').length} critical severity`,
            icon: AlertTriangle,
            target: 'incidents' as DashboardSection,
          },
          {
            label: 'Field Units Deployed',
            value: String(totalUnits),
            detail: `${activePlans.length} active playbooks`,
            icon: Shield,
            target: 'plans' as DashboardSection,
          },
          {
            label: 'Exposed Population',
            value: formatCompactNumber(totalExposed),
            detail: 'Within active corridors',
            icon: Users,
            target: 'map' as DashboardSection,
          },
          {
            label: 'Pending Report Reviews',
            value: String(reports.filter((r) => r.status !== 'Verified').length),
            detail: `${reports.length} total briefs`,
            icon: FileText,
            target: 'reports' as DashboardSection,
          },
        ]
      : [
          {
            label: 'Imagery Scans Stored',
            value: String(analyses.length),
            detail: 'Satellite & UAV passes',
            icon: Radar,
            target: 'imagery' as DashboardSection,
          },
          {
            label: 'Mean Confidence',
            value: `${avgConfidence}%`,
            detail: 'Spectral detection accuracy',
            icon: Activity,
            target: 'imagery' as DashboardSection,
          },
          {
            label: 'Active Hazard Zones',
            value: String(activeIncidents.length),
            detail: `${activeIncidents.reduce((s, i) => s + i.affectedAreaKm2, 0).toFixed(1)} km² mapped`,
            icon: MapIcon,
            target: 'map' as DashboardSection,
          },
          {
            label: 'Published Assessments',
            value: String(reports.length),
            detail: 'Synced with Authority',
            icon: FileText,
            target: 'reports' as DashboardSection,
          },
        ];

  return (
    <div className="space-y-6">
      {/* Role Greeting & Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">
            {currentUser.role === 'Admin'
              ? 'Platform Command & Governance Overview'
              : currentUser.role === 'Authority'
              ? 'Emergency Operations & Dispatch Overview'
              : 'Geospatial & Remote Sensing Overview'}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Signed in as {currentUser.name} · {currentUser.organization}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onNavigate(
              currentUser.role === 'Admin'
                ? 'users'
                : currentUser.role === 'Authority'
                ? 'plans'
                : 'imagery'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>
            {currentUser.role === 'Admin'
              ? 'Manage Operators'
              : currentUser.role === 'Authority'
              ? 'Open Response Plans'
              : 'Open Imagery Lab'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="text-left bg-[#0D1627] border border-slate-800/80 hover:border-slate-700 rounded-xl p-5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-orange-400 group-hover:text-orange-300" aria-hidden="true" />
              </div>
              <div className="text-2xl font-display font-semibold text-white mt-2 font-mono tabular-nums">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-400 mt-1">{kpi.detail}</div>
            </button>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ResponseTrendChart />
        <HazardDistributionChart incidents={incidents} />
      </div>

      {/* Authority gets live compact tactical map right on overview */}
      {currentUser.role === 'Authority' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Live Regional Tactical Map</h3>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="text-xs font-medium text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Full Map View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <DisasterMap compact />
        </div>
      )}

      {/* Role-Specific Bottom Operational Lists */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Priority Incidents List */}
        <div className="xl:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Priority Disaster Alerts</h3>
            <button
              type="button"
              onClick={() => onNavigate('incidents')}
              className="text-xs text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/60">
            {incidents.slice(0, 5).map((inc) => (
              <div
                key={inc.id}
                onClick={() => onNavigate('map', inc.id)}
                className="py-3 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/25 px-2 -mx-2 rounded-lg transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <span>{inc.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inc.region}</span>
                  </div>
                  <div className="text-sm font-medium text-slate-100 truncate mt-0.5">
                    {inc.title}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <HazardIcon type={inc.type} className="w-3.5 h-3.5" />
                    {inc.type}
                  </span>
                  <SeverityLabel severity={inc.severity} />
                  <IncidentStatusLabel status={inc.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel: Activity for Admin, Playbooks for Authority, Scans for Analyst */}
        <div className="xl:col-span-5 bg-[#0D1627] border border-slate-800/80 rounded-xl p-5">
          {currentUser.role === 'Admin' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-white">Recent Platform Activity</h3>
                <button
                  type="button"
                  onClick={() => onNavigate('activity')}
                  className="text-xs text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Log</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                {activityLog.slice(0, 5).map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-[#070D19] border border-slate-800/70 rounded-lg p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="font-medium text-slate-200">{entry.actorName}</span>
                      <span className="font-mono">{formatRelativeTime(entry.timestamp)}</span>
                    </div>
                    <div className="text-slate-300 mt-1">{entry.action}</div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">{entry.target}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {currentUser.role === 'Authority' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-white">Active Response Playbooks</h3>
                <button
                  type="button"
                  onClick={() => onNavigate('plans')}
                  className="text-xs text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Manage Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                {plans.slice(0, 4).map((plan) => {
                  const done = plan.checklist.filter((c) => c.completed).length;
                  const total = plan.checklist.length || 1;
                  const pct = Math.round((done / total) * 100);
                  return (
                    <div
                      key={plan.id}
                      onClick={() => onNavigate('plans')}
                      className="bg-[#070D19] border border-slate-800/70 hover:border-slate-700 rounded-lg p-3 text-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-100 truncate pr-2">{plan.title}</span>
                        <span className="font-mono text-orange-400 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mt-2">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1.5 font-mono">
                        {plan.assignedUnits} units · {done}/{total} tasks completed
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {currentUser.role === 'Analyst' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-white">Recent Imagery Detections</h3>
                <button
                  type="button"
                  onClick={() => onNavigate('imagery')}
                  className="text-xs text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Imagery Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                {analyses.slice(0, 4).map((scan) => (
                  <div
                    key={scan.id}
                    onClick={() => onNavigate('imagery')}
                    className="bg-[#070D19] border border-slate-800/70 hover:border-slate-700 rounded-lg p-2.5 flex items-center gap-3 cursor-pointer"
                  >
                    <img
                      src={scan.imageUrl}
                      alt={scan.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 object-cover rounded-md shrink-0"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-medium text-slate-100 truncate">{scan.title}</div>
                      <div className="text-slate-400 mt-0.5 flex items-center gap-2 font-mono">
                        <span>{scan.detectedType}</span>
                        <span>·</span>
                        <span className="text-orange-400">{scan.confidence}%</span>
                        <span>·</span>
                        <span>{scan.affectedAreaKm2} km²</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
