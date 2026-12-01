import React, { useState } from 'react';
import { ArrowLeft, Lock, Mail, ShieldAlert, User as UserIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onBackToHome: () => void;
  onSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode,
  onBackToHome,
  onSuccess,
}) => {
  const { login, register, demoLoginAsRole } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState<UserRole>('Authority');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        setError(res.error ?? 'Authentication failed.');
        return;
      }
      onSuccess();
    } else {
      const res = register({
        name,
        email,
        password,
        organization,
        role,
      });
      if (!res.ok) {
        setError(res.error ?? 'Registration failed.');
        return;
      }
      onSuccess();
    }
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    setError(null);
    const res = demoLoginAsRole(demoRole);
    if (res.ok) {
      onSuccess();
    } else {
      setError(res.error ?? 'Demo sign-in unavailable.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex flex-col justify-center px-4 py-10">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to TAWARE AI Overview</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#0D1627] border border-slate-800 rounded-2xl overflow-hidden">
          {/* Left Form Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-display font-bold text-white text-lg leading-none">
                    TAWARE AI · طوارئ
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Local Session Authentication
                  </div>
                </div>
              </div>

              <div className="flex items-center bg-[#070D19] p-1 rounded-lg border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                    mode === 'login' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                    mode === 'register'
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-display font-semibold text-white">
                {mode === 'login' ? 'Sign in to Operations Console' : 'Create Operator Account'}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {mode === 'login'
                  ? 'Enter your email and password or select a demonstration role on the right.'
                  : 'Register locally with your email, password, and assigned response role.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs px-3.5 py-2.5 rounded-lg"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Full Name</label>
                    <div className="relative">
                      <UserIcon
                        className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Capt. Faisal Al-Dosari"
                        className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Role</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="Authority">Disaster Response Authority</option>
                        <option value="Analyst">Analyst</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        Organization / Unit
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="e.g., Civil Defense Unit 4"
                        className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@taware.ai"
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {mode === 'login' ? 'Sign In to Workspace' : 'Create Account & Sign In'}
              </button>
            </form>
          </div>

          {/* Right Quick Demo Access Column */}
          <div className="lg:col-span-5 bg-[#0A1120] border-t lg:border-t-0 lg:border-l border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Instant Demonstration Access
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  One-click sign-in with pre-seeded operational data. Password for all demo accounts
                  is <span className="font-mono text-slate-200">Password123!</span>
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    role: 'Admin' as UserRole,
                    email: 'admin@taware.ai',
                    summary: 'User management, platform audit logs, full oversight.',
                  },
                  {
                    role: 'Authority' as UserRole,
                    email: 'authority@taware.ai',
                    summary: 'Disaster alerts, interactive map, emergency response plans.',
                  },
                  {
                    role: 'Analyst' as UserRole,
                    email: 'analyst@taware.ai',
                    summary: 'Satellite & UAV image upload, hazard detection, reports.',
                  },
                ].map((demo) => (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleQuickDemo(demo.role)}
                    className="w-full text-left bg-[#0D1627] border border-slate-800 hover:border-orange-500/70 rounded-xl p-3.5 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white group-hover:text-orange-400 transition-colors">
                        {demo.role} Console
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{demo.email}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{demo.summary}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-slate-500 border-t border-slate-800/80 pt-4">
              All accounts, sessions, and disaster data are stored locally in browser{' '}
              <span className="font-mono text-slate-400">localStorage</span> without external
              authentication dependencies.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
