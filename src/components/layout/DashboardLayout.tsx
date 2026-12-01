import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Radar,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardSection, UserRole } from '../../types';
import { getRoleDisplayName } from '../common/StatusIndicators';

interface NavItem {
  id: DashboardSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Command Overview',
    icon: LayoutDashboard,
    roles: ['Admin', 'Authority', 'Analyst'],
  },
  {
    id: 'map',
    label: 'Geospatial Map',
    icon: MapIcon,
    roles: ['Admin', 'Authority', 'Analyst'],
  },
  {
    id: 'incidents',
    label: 'Disaster Alerts',
    icon: AlertTriangle,
    roles: ['Admin', 'Authority', 'Analyst'],
  },
  {
    id: 'plans',
    label: 'Response Plans',
    icon: ClipboardList,
    roles: ['Admin', 'Authority'],
  },
  {
    id: 'imagery',
    label: 'Satellite & UAV Lab',
    icon: Radar,
    roles: ['Admin', 'Analyst'],
  },
  {
    id: 'reports',
    label: 'Reports Center',
    icon: FileText,
    roles: ['Admin', 'Authority', 'Analyst'],
  },
  {
    id: 'users',
    label: 'User Management',
    icon: Users,
    roles: ['Admin'],
  },
  {
    id: 'activity',
    label: 'Activity Log',
    icon: Activity,
    roles: ['Admin'],
  },
];

interface DashboardLayoutProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activeSection,
  onSelectSection,
  children,
}) => {
  const { currentUser, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(currentUser.role));
  const currentNav = allowedNav.find((n) => n.id === activeSection) ?? allowedNav[0];

  const handleSelect = (id: DashboardSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0A1120] border-r border-slate-800/80">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base font-display font-bold tracking-tight text-white leading-none">
              TAWARE AI
            </div>
            <div className="text-[11px] text-slate-400 mt-1">طوارئ · {currentUser.role}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {allowedNav.map((item) => {
          const Icon = item.icon;
          const isActive = currentNav.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Operator Footer */}
      <div className="p-4 border-t border-slate-800/80 space-y-3">
        <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
          <div className="text-xs font-semibold text-white truncate">{currentUser.name}</div>
          <div className="text-[11px] text-orange-400 mt-0.5 truncate">
            {getRoleDisplayName(currentUser.role)}
          </div>
          <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
            {currentUser.email}
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-800 hover:border-rose-500/50 text-xs font-medium text-slate-300 hover:text-rose-300 bg-[#070D19] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#070D19]/95 backdrop-blur border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 truncate">
              <span className="text-slate-200 font-medium whitespace-nowrap">TAWARE AI</span>
              <span aria-hidden="true">/</span>
              <span className="whitespace-nowrap">{currentUser.role}</span>
              <span aria-hidden="true">/</span>
              <span className="text-white font-medium truncate">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400">
              {currentUser.organization}
            </span>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-200 hover:text-white bg-[#0D1627] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
