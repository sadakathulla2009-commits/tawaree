import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ActivityLogView } from './components/admin/ActivityLogView';
import { UserManagementView } from './components/admin/UserManagementView';
import { ImageryLabView } from './components/analyst/ImageryLabView';
import { AuthPage } from './components/auth/AuthPage';
import { IncidentsView } from './components/authority/IncidentsView';
import { ResponsePlansView } from './components/authority/ResponsePlansView';
import { RoleOverview } from './components/dashboard/RoleOverview';
import { LandingPage } from './components/landing/LandingPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DisasterMap } from './components/map/DisasterMap';
import { ReportsCenterView } from './components/reports/ReportsCenterView';
import { DashboardSection, UserRole } from './types';

type TopRoute = 'landing' | 'login' | 'register' | 'dashboard';

const ROLE_ALLOWED_SECTIONS: Record<UserRole, DashboardSection[]> = {
  Admin: ['overview', 'map', 'incidents', 'plans', 'imagery', 'reports', 'users', 'activity'],
  Authority: ['overview', 'map', 'incidents', 'plans', 'reports'],
  Analyst: ['overview', 'map', 'incidents', 'imagery', 'reports'],
};

const TawareRouter: React.FC = () => {
  const { currentUser } = useApp();

  const [route, setRoute] = useState<TopRoute>(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('/dashboard')) return 'dashboard';
    if (hash === '/login') return 'login';
    if (hash === '/register') return 'register';
    return 'landing';
  });

  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [mapFocusIncidentId, setMapFocusIncidentId] = useState<string | null>(null);

  // Protect dashboard route based on localStorage session
  useEffect(() => {
    if (route === 'dashboard' && !currentUser) {
      setRoute('login');
      window.location.hash = '#/login';
    }
  }, [route, currentUser]);

  // Enforce role permissions on active dashboard section
  useEffect(() => {
    if (currentUser) {
      const allowed = ROLE_ALLOWED_SECTIONS[currentUser.role];
      if (!allowed.includes(activeSection)) {
        setActiveSection('overview');
      }
    }
  }, [currentUser, activeSection]);

  const navigateTo = (nextRoute: TopRoute) => {
    if (nextRoute === 'dashboard' && !currentUser) {
      setRoute('login');
      window.location.hash = '#/login';
      return;
    }
    setRoute(nextRoute);
    window.location.hash =
      nextRoute === 'landing'
        ? '#/'
        : nextRoute === 'dashboard'
        ? `#/dashboard/${activeSection}`
        : `#/${nextRoute}`;
  };

  const handleDashboardSection = (section: DashboardSection, focusIncidentId?: string) => {
    if (!currentUser) {
      navigateTo('login');
      return;
    }
    const allowed = ROLE_ALLOWED_SECTIONS[currentUser.role];
    const safeSection = allowed.includes(section) ? section : 'overview';
    if (focusIncidentId) {
      setMapFocusIncidentId(focusIncidentId);
    }
    setActiveSection(safeSection);
    setRoute('dashboard');
    window.location.hash = `#/dashboard/${safeSection}`;
  };

  if (route === 'login' || route === 'register') {
    if (currentUser) {
      return (
        <DashboardLayout
          activeSection={activeSection}
          onSelectSection={(sec) => handleDashboardSection(sec)}
        >
          <RoleOverview onNavigate={handleDashboardSection} />
        </DashboardLayout>
      );
    }
    return (
      <AuthPage
        initialMode={route}
        onBackToHome={() => navigateTo('landing')}
        onSuccess={() => {
          setActiveSection('overview');
          setRoute('dashboard');
          window.location.hash = '#/dashboard/overview';
        }}
      />
    );
  }

  if (route === 'dashboard' && currentUser) {
    const allowed = ROLE_ALLOWED_SECTIONS[currentUser.role];
    const safeSection = allowed.includes(activeSection) ? activeSection : 'overview';

    return (
      <DashboardLayout
        activeSection={safeSection}
        onSelectSection={(sec) => handleDashboardSection(sec)}
      >
        {safeSection === 'overview' && <RoleOverview onNavigate={handleDashboardSection} />}
        {safeSection === 'map' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Regional Geospatial Operations Map
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Inspect active disaster perimeters, deployed units, and coordinate live status updates.
              </p>
            </div>
            <DisasterMap
              selectedIncidentId={mapFocusIncidentId}
              onSelectIncident={setMapFocusIncidentId}
            />
          </div>
        )}
        {safeSection === 'incidents' && (
          <IncidentsView
            onFocusOnMap={(incId) => handleDashboardSection('map', incId)}
          />
        )}
        {safeSection === 'plans' && <ResponsePlansView />}
        {safeSection === 'imagery' && (
          <ImageryLabView
            onNavigateToReports={() => handleDashboardSection('reports')}
            onFocusOnMap={(incId) => handleDashboardSection('map', incId)}
          />
        )}
        {safeSection === 'reports' && <ReportsCenterView />}
        {safeSection === 'users' && <UserManagementView />}
        {safeSection === 'activity' && <ActivityLogView />}
      </DashboardLayout>
    );
  }

  return (
    <LandingPage
      onOpenAuth={(mode) => navigateTo(mode)}
      onEnterWorkspace={() => handleDashboardSection('overview')}
    />
  );
};

export default function App() {
  return (
    <AppProvider>
      <TawareRouter />
    </AppProvider>
  );
}
