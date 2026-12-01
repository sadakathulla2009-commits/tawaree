import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ClipboardCheck,
  MapPin,
  Radar,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_IMAGE_ASSETS } from '../../data/seedData';
import { DisasterType, UserRole } from '../../types';
import { HazardIcon } from '../common/StatusIndicators';

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  onEnterWorkspace: () => void;
}

const SCENARIO_TABS: Array<{
  type: DisasterType;
  title: string;
  region: string;
  metric: string;
  description: string;
  imageUrl: string;
}> = [
  {
    type: 'Flood',
    title: 'Coastal Urban Flash Flood Inundation',
    region: 'Jeddah Southern Drainage Corridor',
    metric: '24.6 km² flooded · 18,400 residents monitored',
    description:
      'High-resolution UAV nadir orthomosaics isolate submerged arterial roadways and passable elevated bridges for amphibious rescue routing.',
    imageUrl: SAMPLE_IMAGE_ASSETS.floodUav,
  },
  {
    type: 'Wildfire',
    title: 'Highland Forest Thermal Ridge Front',
    region: 'Al-Soudah Escarpment Ridge',
    metric: '19.3 km² perimeter · 642°C peak SWIR band',
    description:
      'Multispectral thermal bands track active flame fronts, smoke drift vectors, and charred containment lines in rugged mountain terrain.',
    imageUrl: SAMPLE_IMAGE_ASSETS.wildfireSat,
  },
  {
    type: 'Cyclone',
    title: 'Tropical Cyclone Storm Surge Approach',
    region: 'Salalah Coastal Shelf · Arabian Sea',
    metric: '88.0 km² surge zone · 145 km/h eye wall',
    description:
      'Geostationary infrared cloud tracking forecasts coastal surge windows and triggers port lockdowns and shelter readiness checklists.',
    imageUrl: SAMPLE_IMAGE_ASSETS.cycloneSat,
  },
  {
    type: 'Earthquake',
    title: 'Post-Seismic Viaduct & Structural Assessment',
    region: 'Aqaba Maritime Logistics Corridor',
    metric: '11.4 km² scan · 98% structural detection',
    description:
      'Rapid post-tremor drone surveys pinpoint collapsed bridge spans, debris clusters, and clear staging lanes for USAR response teams.',
    imageUrl: SAMPLE_IMAGE_ASSETS.earthquakeUav,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  onEnterWorkspace,
}) => {
  const { currentUser, demoLoginAsRole } = useApp();
  const [activeScenario, setActiveScenario] = useState<DisasterType>('Flood');

  const selectedScenario =
    SCENARIO_TABS.find((s) => s.type === activeScenario) ?? SCENARIO_TABS[0];

  const handleDemoRole = (role: UserRole) => {
    const res = demoLoginAsRole(role);
    if (res.ok) {
      onEnterWorkspace();
    }
  };

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#070D19]/90 backdrop-blur border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            TAWARE AI
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#capabilities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#scenarios"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Scenarios
            </a>
            <a
              href="#roles"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Roles
            </a>
            <a
              href="#access"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Access
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <div className="text-sm font-medium text-orange-400">
                طوارئ · Disaster Intelligence & Emergency Coordination
              </div>

              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.08] max-w-xl"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Detect Early. Respond Faster. Save Lives.
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                TAWARE AI unifies satellite and UAV imagery analysis, interactive geospatial hazard
                mapping, and role-based civil defense workflows in a single command workspace built
                for rapid disaster response.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {currentUser ? (
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Continue to {currentUser.role} Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Open Operations Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('register')}
                      className="px-5 py-3 bg-[#0D1627] border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      Create Account
                    </button>
                  </>
                )}
              </div>
            </motion.div>

            {/* Right Visual Carrier */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-800/90 bg-[#0D1627] min-h-[320px] lg:min-h-[420px]"
            >
              <img
                src={SAMPLE_IMAGE_ASSETS.heroSatellite}
                alt="Orbital satellite view of coastal metropolitan delta illuminated at twilight"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070D19] via-[#070D19]/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-orange-400">
                    REGIONAL EARTH OBSERVATION CORRIDOR
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    8 active & historic incidents tracked across 4 hazard models
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-300 bg-[#070D19]/90 border border-slate-700 px-3 py-1.5 rounded-lg">
                  23.885°N · 45.079°E
                </span>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-800/80">
            <div>
              <div className="text-2xl font-display font-bold text-white font-mono tabular-nums">
                4 Models
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Flood, Wildfire, Cyclone, and Earthquake intelligence
              </div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-white font-mono tabular-nums">
                3 Consoles
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Dedicated permissions for Admin, Authority, and Analyst
              </div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-white font-mono tabular-nums">
                &lt; 2s Scan
              </div>
              <div className="text-xs text-slate-400 mt-1">
                In-browser satellite & UAV spectral hazard segmentation
              </div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-white font-mono tabular-nums">
                Zero Keys
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Instant local persistence with realistic sample datasets
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" className="border-t border-slate-800/80 bg-[#0A1120]/50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Operational Capabilities Across Every Response Phase
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                From first satellite pass to field unit deployment and verified situation reports.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-orange-400">01. Geospatial Tracking</span>
                  <MapPin className="w-4 h-4 text-orange-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Interactive Tactical Map & Live Incident Triage
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Zoom, pan, and filter regional disasters across flood basins, wildfire fronts,
                  cyclone tracks, and seismic fault zones. Authorities update severity, dispatch
                  units, and log ground updates directly from map markers.
                </p>
              </div>

              <div className="lg:col-span-5 bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-orange-400">02. Imagery Lab</span>
                  <Radar className="w-4 h-4 text-orange-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Satellite & UAV Damage Detection
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Upload aerial or orbital captures and run immediate browser-side spectral
                  analysis to highlight affected zones, compute coverage area, and publish alerts.
                </p>
              </div>

              <div className="lg:col-span-5 bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-orange-400">03. Response Playbooks</span>
                  <ClipboardCheck className="w-4 h-4 text-orange-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Actionable Emergency Checklists
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Track shelter readiness, utility isolation, and aerial suppression tasks with
                  live completion progress and unit assignments.
                </p>
              </div>

              <div className="lg:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-orange-400">04. Governance & Audit</span>
                  <Users className="w-4 h-4 text-orange-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Role-Based Access & Exportable Intelligence Briefs
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Administrators govern operator accounts and export full CSV audit logs while
                  Analysts and Authorities generate, verify, and download formatted disaster briefs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Disaster Scenarios */}
        <section id="scenarios" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Pre-Loaded Disaster Scenarios
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Inspect realistic multi-hazard datasets ready inside the demonstration workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-[#0D1627] p-1 rounded-lg border border-slate-800">
              {SCENARIO_TABS.map((tab) => (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => setActiveScenario(tab.type)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    activeScenario === tab.type
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <HazardIcon type={tab.type} className="w-3.5 h-3.5" />
                  <span>{tab.type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#0D1627] border border-slate-800/80 rounded-2xl overflow-hidden">
            <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-slate-900">
              <img
                src={selectedScenario.imageUrl}
                alt={selectedScenario.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <div className="text-xs font-mono text-orange-400">{selectedScenario.region}</div>
              <h3 className="text-2xl font-display font-semibold text-white">
                {selectedScenario.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedScenario.description}
              </p>
              <div className="text-xs font-mono text-slate-200 bg-[#070D19] border border-slate-800 rounded-lg px-3.5 py-2.5">
                {selectedScenario.metric}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => (currentUser ? onEnterWorkspace() : handleDemoRole('Analyst'))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <span>Inspect in Live Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Role Architecture & Instant Demo Launch */}
        <section id="roles" className="border-t border-slate-800/80 bg-[#0A1120]/50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Three Role-Based Command Consoles
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Launch any demonstration console directly or register your own local account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  role: 'Admin' as UserRole,
                  title: 'System Administrator',
                  email: 'admin@taware.ai',
                  permissions: [
                    'Manage operator accounts & role permissions',
                    'Monitor real-time platform audit logs & CSV export',
                    'Oversee all disaster alerts, plans, and reports',
                  ],
                },
                {
                  role: 'Authority' as UserRole,
                  title: 'Disaster Response Authority',
                  email: 'authority@taware.ai',
                  permissions: [
                    'Triage active alerts & update operational status',
                    'Execute emergency response checklists & unit dispatch',
                    'Verify intelligence reports & view tactical map',
                  ],
                },
                {
                  role: 'Analyst' as UserRole,
                  title: 'Geospatial Analyst',
                  email: 'analyst@taware.ai',
                  permissions: [
                    'Upload satellite or UAV imagery for spectral scans',
                    'Detect hazard bounding zones & thermal/flood coverage',
                    'Publish map alerts & generate assessment reports',
                  ],
                },
              ].map((card) => (
                <div
                  key={card.role}
                  className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="text-xs font-mono text-orange-400">{card.role} Role</div>
                    <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {card.permissions.map((perm) => (
                        <li key={perm} className="flex items-start gap-2">
                          <span className="text-orange-400 mt-0.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{perm}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                    <div className="text-[11px] font-mono text-slate-400">
                      Demo: {card.email} · Password123!
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDemoRole(card.role)}
                      className="w-full py-2 px-4 bg-[#070D19] hover:bg-orange-500 border border-slate-700 hover:border-orange-500 text-slate-100 hover:text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Launch {card.role} Console
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Access Callout */}
        <section id="access" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-[#0D1627] border border-slate-800/80 rounded-2xl p-8 flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl font-display font-bold text-white">
                Ready for Immediate Operational Testing
              </h2>
              <p className="text-sm text-slate-300">
                Sign in with email and password or register a custom operator role. All sessions,
                alerts, imagery scans, and reports persist locally in your browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2.5 bg-[#070D19] border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Register Account
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Sign In Now
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-orange-400" aria-hidden="true" />
            <span className="font-semibold text-slate-200">TAWARE AI (طوارئ)</span>
            <span aria-hidden="true">·</span>
            <span>Detect Early. Respond Faster. Save Lives.</span>
          </div>
          <div>© {new Date().getFullYear()} TAWARE AI Disaster Intelligence Platform</div>
        </div>
      </footer>
    </div>
  );
};
