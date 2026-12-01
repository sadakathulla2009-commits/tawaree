import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudLightning,
  Flame,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import {
  DisasterType,
  IncidentStatus,
  PlanStatus,
  ReportStatus,
  SeverityLevel,
  UserRole,
} from '../../types';

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCompactNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export const HazardIcon: React.FC<{ type: DisasterType; className?: string }> = ({
  type,
  className = 'w-4 h-4',
}) => {
  switch (type) {
    case 'Flood':
      return <Waves className={`${className} text-sky-400`} aria-hidden="true" />;
    case 'Wildfire':
      return <Flame className={`${className} text-orange-400`} aria-hidden="true" />;
    case 'Cyclone':
      return <CloudLightning className={`${className} text-amber-400`} aria-hidden="true" />;
    case 'Earthquake':
      return <Activity className={`${className} text-rose-400`} aria-hidden="true" />;
  }
};

export const SeverityLabel: React.FC<{ severity: SeverityLevel }> = ({ severity }) => {
  const styles: Record<SeverityLevel, { text: string; icon: React.ReactNode }> = {
    Critical: {
      text: 'text-rose-400',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />,
    },
    High: {
      text: 'text-orange-400',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-hidden="true" />,
    },
    Moderate: {
      text: 'text-amber-300',
      icon: <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />,
    },
    Low: {
      text: 'text-slate-300',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />,
    },
  };

  const current = styles[severity];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${current.text}`}>
      {current.icon}
      <span>{severity}</span>
    </span>
  );
};

export const IncidentStatusLabel: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const colorMap: Record<IncidentStatus, string> = {
    Active: 'text-rose-400',
    Responding: 'text-orange-400',
    Contained: 'text-amber-300',
    Resolved: 'text-emerald-400',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorMap[status]}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Active'
            ? 'bg-rose-400'
            : status === 'Responding'
            ? 'bg-orange-400'
            : status === 'Contained'
            ? 'bg-amber-300'
            : 'bg-emerald-400'
        }`}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
};

export const PlanStatusLabel: React.FC<{ status: PlanStatus }> = ({ status }) => {
  const map: Record<PlanStatus, string> = {
    Active: 'text-orange-400',
    Standby: 'text-amber-300',
    Completed: 'text-emerald-400',
  };
  return <span className={`text-xs font-medium whitespace-nowrap ${map[status]}`}>{status}</span>;
};

export const ReportStatusLabel: React.FC<{ status: ReportStatus }> = ({ status }) => {
  const map: Record<ReportStatus, string> = {
    Verified: 'text-emerald-400',
    Published: 'text-sky-400',
    'Under Review': 'text-amber-300',
    Archived: 'text-slate-400',
  };
  return <span className={`text-xs font-medium whitespace-nowrap ${map[status]}`}>{status}</span>;
};

export function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case 'Admin':
      return 'System Administrator';
    case 'Authority':
      return 'Disaster Response Authority';
    case 'Analyst':
      return 'Geospatial Analyst';
  }
}
