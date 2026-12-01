import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Shield,
  Square,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DisasterType, PlanStatus, SeverityLevel } from '../../types';
import {
  HazardIcon,
  PlanStatusLabel,
  SeverityLabel,
  formatCompactNumber,
  formatRelativeTime,
} from '../common/StatusIndicators';

export const ResponsePlansView: React.FC = () => {
  const { plans, incidents, currentUser, toggleChecklistItem, updatePlanStatus, addResponsePlan } =
    useApp();

  const [statusFilter, setStatusFilter] = useState<PlanStatus | 'All'>('All');
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [disasterType, setDisasterType] = useState<DisasterType>('Flood');
  const [region, setRegion] = useState('Makkah Province');
  const [priority, setPriority] = useState<SeverityLevel>('High');
  const [units, setUnits] = useState('10');
  const [capacity, setCapacity] = useState('12000');
  const [stepsText, setStepsText] = useState(
    'Establish outer safety perimeter\nDeploy field communications relay\nCoordinate medical triage & shelter intake'
  );

  const canModify = currentUser?.role === 'Authority' || currentUser?.role === 'Admin';

  const filteredPlans = plans.filter((p) =>
    statusFilter === 'All' ? true : p.status === statusFilter
  );

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !currentUser) return;
    const lines = stepsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const matchingInc = incidents.find((i) => i.type === disasterType);

    addResponsePlan({
      title: title.trim(),
      disasterType,
      linkedIncidentId: matchingInc?.id,
      region: region.trim(),
      status: 'Active',
      priority,
      commander: currentUser.name,
      assignedUnits: Math.max(1, Number(units) || 6),
      evacuationCapacity: Math.max(500, Number(capacity) || 5000),
      checklist: lines.map((line, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        label: line,
        completed: false,
        assignedTeam: `Response Squad 0${idx + 1}`,
      })),
    });

    setShowModal(false);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Emergency Response Plans</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Active tactical playbooks, unit allocations, and evacuation readiness checklists.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#0D1627] p-1 rounded-lg border border-slate-800">
            {(['All', 'Active', 'Standby', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {canModify && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Response Plan</span>
            </button>
          )}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPlans.map((plan) => {
          const completedCount = plan.checklist.filter((c) => c.completed).length;
          const totalCount = plan.checklist.length || 1;
          const progressPct = Math.round((completedCount / totalCount) * 100);

          return (
            <div
              key={plan.id}
              className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                      <span>{plan.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{plan.region}</span>
                      {plan.linkedIncidentId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-orange-400">{plan.linkedIncidentId}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1">{plan.title}</h3>
                  </div>
                  <HazardIcon type={plan.disasterType} className="w-5 h-5 shrink-0" />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs py-2 border-y border-slate-800/80">
                  <SeverityLabel severity={plan.priority} />
                  <PlanStatusLabel status={plan.status} />
                  <span className="text-slate-400 inline-flex items-center gap-1 font-mono tabular-nums">
                    <Shield className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    {plan.assignedUnits} units
                  </span>
                  <span className="text-slate-400 inline-flex items-center gap-1 font-mono tabular-nums">
                    <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {formatCompactNumber(plan.evacuationCapacity)} shelter cap.
                  </span>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-400">
                      Commander: <span className="text-slate-200">{plan.commander}</span>
                    </span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {completedCount}/{totalCount} steps ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#070D19] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-2 pt-1">
                  {plan.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canModify}
                      onClick={() => canModify && toggleChecklistItem(plan.id, item.id)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors ${
                        item.completed
                          ? 'bg-[#070D19]/70 border-slate-800/60 text-slate-400'
                          : 'bg-[#070D19] border-slate-800 text-slate-200 hover:border-slate-700'
                      } ${canModify ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      {item.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className={`text-xs ${item.completed ? 'line-through' : ''}`}>
                          {item.label}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {item.assignedTeam}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Controls */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-mono">
                  Updated {formatRelativeTime(plan.updatedAt)}
                </span>

                {canModify && (
                  <div className="flex items-center gap-1.5">
                    {(['Active', 'Standby', 'Completed'] as PlanStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updatePlanStatus(plan.id, st)}
                        className={`px-2.5 py-1 rounded-md border text-xs transition-colors cursor-pointer ${
                          plan.status === st
                            ? 'bg-orange-500 border-orange-500 text-white'
                            : 'bg-[#070D19] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Plan Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0D1627] border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Create Emergency Response Plan</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Plan Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Red Sea Port Evacuation Protocol Beta"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Hazard Category</label>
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
                  <label className="block text-xs text-slate-400 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as SeverityLevel)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs text-slate-400 mb-1">Assigned Units</label>
                  <input
                    type="number"
                    min="1"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">Evacuation Shelter Capacity</label>
                  <input
                    type="number"
                    min="100"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Region</label>
                <input
                  type="text"
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Action Checklist Steps (one per line)
                </label>
                <textarea
                  rows={3}
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
                >
                  Save & Activate Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
