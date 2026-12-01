import React, { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole, UserStatus } from '../../types';
import { formatRelativeTime } from '../common/StatusIndicators';

export const UserManagementView: React.FC = () => {
  const {
    users,
    currentUser,
    createUserByAdmin,
    updateUserRoleAndStatus,
    deleteUserByAdmin,
  } = useApp();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All'>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState<UserRole>('Analyst');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.organization.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, roleFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = createUserByAdmin({
      name,
      email,
      password,
      organization,
      role,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Could not create user.');
      return;
    }
    setShowCreateModal(false);
    setName('');
    setEmail('');
    setPassword('');
    setOrganization('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">User Directory & Role Access</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Provision accounts, assign Admin, Authority, or Analyst roles, and manage access status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Operator</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search operators by name, email, or organization..."
            className="w-full bg-[#070D19] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#070D19] p-1 rounded-lg border border-slate-800">
          {(['All', 'Admin', 'Authority', 'Analyst'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                roleFilter === r ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-medium text-slate-400 bg-[#0A1120]">
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-3">Organization</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Last Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filtered.map((usr) => {
                const isSelf = currentUser?.id === usr.id;
                return (
                  <tr key={usr.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-100">
                        {usr.name} {isSelf && <span className="text-orange-400 font-mono">(You)</span>}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">{usr.email}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{usr.organization}</td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Change role for ${usr.name}`}
                        disabled={isSelf}
                        value={usr.role}
                        onChange={(e) =>
                          updateUserRoleAndStatus(usr.id, e.target.value as UserRole, usr.status)
                        }
                        className="bg-[#070D19] border border-slate-700 disabled:opacity-60 rounded-md px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-orange-500"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Authority">Authority</option>
                        <option value="Analyst">Analyst</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Change status for ${usr.name}`}
                        disabled={isSelf}
                        value={usr.status}
                        onChange={(e) =>
                          updateUserRoleAndStatus(usr.id, usr.role, e.target.value as UserStatus)
                        }
                        className={`bg-[#070D19] border border-slate-700 disabled:opacity-60 rounded-md px-2 py-1 text-xs focus:outline-none focus:border-orange-500 ${
                          usr.status === 'Active' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400 whitespace-nowrap">
                      {usr.lastLoginAt ? formatRelativeTime(usr.lastLoginAt) : 'Never'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => deleteUserByAdmin(usr.id)}
                        title={isSelf ? 'Cannot delete active session user' : 'Delete operator'}
                        className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0D1627] border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Provision New Operator</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs px-3 py-2 rounded-lg">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Dr. Huda Al-Ghamdi"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@taware.ai"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Analyst">Analyst</option>
                    <option value="Authority">Authority</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g., SAR Mapping Unit"
                    className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
