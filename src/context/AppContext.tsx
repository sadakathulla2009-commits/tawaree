import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { resetAllDemoData, storage } from '../services/storage';
import {
  ActivityLogEntry,
  DisasterIncident,
  DisasterReport,
  ImageryAnalysis,
  IncidentStatus,
  PlanStatus,
  ResponsePlan,
  ReportStatus,
  SeverityLevel,
  User,
  UserRole,
  UserStatus,
} from '../types';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  organization: string;
  role: UserRole;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: User;
}

interface AppContextValue {
  currentUser: User | null;
  users: User[];
  incidents: DisasterIncident[];
  plans: ResponsePlan[];
  analyses: ImageryAnalysis[];
  reports: DisasterReport[];
  activityLog: ActivityLogEntry[];

  // Auth actions
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  demoLoginAsRole: (role: UserRole) => AuthResult;
  logout: () => void;

  // Incident actions
  addIncident: (
    incident: Omit<DisasterIncident, 'id' | 'reportedAt' | 'updatedAt' | 'updates'>
  ) => DisasterIncident;
  updateIncidentStatus: (
    incidentId: string,
    status: IncidentStatus,
    severity?: SeverityLevel,
    note?: string
  ) => void;
  addIncidentNote: (incidentId: string, message: string) => void;

  // Response plan actions
  toggleChecklistItem: (planId: string, itemId: string) => void;
  updatePlanStatus: (planId: string, status: PlanStatus, assignedUnits?: number) => void;
  addResponsePlan: (plan: Omit<ResponsePlan, 'id' | 'updatedAt'>) => ResponsePlan;

  // Imagery analysis actions
  addImageryAnalysis: (
    analysis: Omit<ImageryAnalysis, 'id' | 'analyzedAt'>
  ) => ImageryAnalysis;
  linkAnalysisToIncident: (analysisId: string, incidentId: string) => void;

  // Reports actions
  addReport: (report: Omit<DisasterReport, 'id' | 'createdAt'>) => DisasterReport;
  updateReportStatus: (reportId: string, status: ReportStatus) => void;
  deleteReport: (reportId: string) => void;

  // Admin user actions
  createUserByAdmin: (input: RegisterInput) => AuthResult;
  updateUserRoleAndStatus: (
    userId: string,
    role: UserRole,
    status: UserStatus
  ) => void;
  deleteUserByAdmin: (userId: string) => void;

  // Demo utilities
  resetDemoWorkspace: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => storage.getUsers());
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const id = storage.getSessionUserId();
    if (!id) return null;
    const found = storage.getUsers().find((u) => u.id === id && u.status === 'Active');
    return found ?? null;
  });
  const [incidents, setIncidents] = useState<DisasterIncident[]>(() => storage.getIncidents());
  const [plans, setPlans] = useState<ResponsePlan[]>(() => storage.getPlans());
  const [analyses, setAnalyses] = useState<ImageryAnalysis[]>(() => storage.getAnalyses());
  const [reports, setReports] = useState<DisasterReport[]>(() => storage.getReports());
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() => storage.getActivity());

  useEffect(() => {
    if (currentUser) {
      const fresh = users.find((u) => u.id === currentUser.id);
      if (!fresh || fresh.status === 'Suspended') {
        storage.setSessionUserId(null);
        setCurrentUser(null);
      } else if (fresh !== currentUser) {
        setCurrentUser(fresh);
      }
    }
  }, [users, currentUser]);

  const appendActivity = useCallback(
    (
      actorName: string,
      actorRole: UserRole | 'System',
      action: string,
      category: ActivityLogEntry['category'],
      target: string
    ) => {
      const entry: ActivityLogEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorName,
        actorRole,
        action,
        category,
        target,
        timestamp: new Date().toISOString(),
      };
      setActivityLog((prev) => {
        const next = [entry, ...prev].slice(0, 120);
        storage.saveActivity(next);
        return next;
      });
    },
    []
  );

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      if (found.status === 'Suspended') {
        return { ok: false, error: 'This account is currently suspended by an Administrator.' };
      }

      const now = new Date().toISOString();
      const updatedUser: User = { ...found, lastLoginAt: now };
      const nextUsers = users.map((u) => (u.id === found.id ? updatedUser : u));
      setUsers(nextUsers);
      storage.saveUsers(nextUsers);
      storage.setSessionUserId(updatedUser.id);
      setCurrentUser(updatedUser);
      appendActivity(updatedUser.name, updatedUser.role, 'Signed in to TAWARE AI console', 'Auth', updatedUser.email);
      return { ok: true, user: updatedUser };
    },
    [users, appendActivity]
  );

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 6) {
        return { ok: false, error: 'Please complete all fields (password must be at least 6 characters).' };
      }
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const now = new Date().toISOString();
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: normalized,
        password: input.password,
        role: input.role,
        organization: input.organization.trim() || `${input.role} Operations Unit`,
        status: 'Active',
        createdAt: now,
        lastLoginAt: now,
      };
      const nextUsers = [newUser, ...users];
      setUsers(nextUsers);
      storage.saveUsers(nextUsers);
      storage.setSessionUserId(newUser.id);
      setCurrentUser(newUser);
      appendActivity(newUser.name, newUser.role, 'Registered new operator account', 'Auth', `${newUser.role} · ${newUser.email}`);
      return { ok: true, user: newUser };
    },
    [users, appendActivity]
  );

  const demoLoginAsRole = useCallback(
    (role: UserRole): AuthResult => {
      const match = users.find((u) => u.role === role && u.status === 'Active');
      if (!match) {
        return { ok: false, error: `No active demo account available for ${role}.` };
      }
      return login(match.email, match.password);
    },
    [users, login]
  );

  const logout = useCallback(() => {
    if (currentUser) {
      appendActivity(currentUser.name, currentUser.role, 'Signed out of session', 'Auth', currentUser.email);
    }
    storage.setSessionUserId(null);
    setCurrentUser(null);
  }, [currentUser, appendActivity]);

  const addIncident = useCallback(
    (input: Omit<DisasterIncident, 'id' | 'reportedAt' | 'updatedAt' | 'updates'>): DisasterIncident => {
      const now = new Date().toISOString();
      const created: DisasterIncident = {
        ...input,
        id: `INC-2026-${Math.floor(100 + Math.random() * 899)}`,
        reportedAt: now,
        updatedAt: now,
        updates: [],
      };
      setIncidents((prev) => {
        const next = [created, ...prev];
        storage.saveIncidents(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Created ${created.severity.toLowerCase()} ${created.type.toLowerCase()} alert`,
          'Incident',
          `${created.id} · ${created.locationName}`
        );
      }
      return created;
    },
    [currentUser, appendActivity]
  );

  const updateIncidentStatus = useCallback(
    (incidentId: string, status: IncidentStatus, severity?: SeverityLevel, note?: string) => {
      const now = new Date().toISOString();
      let targetTitle = incidentId;
      setIncidents((prev) => {
        const next = prev.map((inc) => {
          if (inc.id !== incidentId) return inc;
          targetTitle = `${inc.id} · ${inc.locationName}`;
          const newUpdates =
            note && note.trim() && currentUser
              ? [
                  {
                    id: `upd-${Date.now()}`,
                    authorName: currentUser.name,
                    authorRole: currentUser.role,
                    message: note.trim(),
                    timestamp: now,
                  },
                  ...inc.updates,
                ]
              : inc.updates;
          return {
            ...inc,
            status,
            severity: severity ?? inc.severity,
            updatedAt: now,
            updates: newUpdates,
          };
        });
        storage.saveIncidents(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Updated incident status to ${status}${severity ? ` (${severity})` : ''}`,
          'Incident',
          targetTitle
        );
      }
    },
    [currentUser, appendActivity]
  );

  const addIncidentNote = useCallback(
    (incidentId: string, message: string) => {
      if (!message.trim() || !currentUser) return;
      const now = new Date().toISOString();
      let targetLabel = incidentId;
      setIncidents((prev) => {
        const next = prev.map((inc) => {
          if (inc.id !== incidentId) return inc;
          targetLabel = `${inc.id} · ${inc.locationName}`;
          return {
            ...inc,
            updatedAt: now,
            updates: [
              {
                id: `upd-${Date.now()}`,
                authorName: currentUser.name,
                authorRole: currentUser.role,
                message: message.trim(),
                timestamp: now,
              },
              ...inc.updates,
            ],
          };
        });
        storage.saveIncidents(next);
        return next;
      });
      appendActivity(currentUser.name, currentUser.role, 'Posted field situation update', 'Incident', targetLabel);
    },
    [currentUser, appendActivity]
  );

  const toggleChecklistItem = useCallback(
    (planId: string, itemId: string) => {
      const now = new Date().toISOString();
      let planLabel = planId;
      let itemLabel = '';
      let nextCompleted = false;
      setPlans((prev) => {
        const next = prev.map((plan) => {
          if (plan.id !== planId) return plan;
          planLabel = `${plan.id} · ${plan.title}`;
          const updatedChecklist = plan.checklist.map((item) => {
            if (item.id !== itemId) return item;
            itemLabel = item.label;
            nextCompleted = !item.completed;
            return { ...item, completed: nextCompleted };
          });
          return { ...plan, updatedAt: now, checklist: updatedChecklist };
        });
        storage.savePlans(next);
        return next;
      });
      if (currentUser && itemLabel) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `${nextCompleted ? 'Completed' : 'Reopened'} checklist task: ${itemLabel}`,
          'Response Plan',
          planLabel
        );
      }
    },
    [currentUser, appendActivity]
  );

  const updatePlanStatus = useCallback(
    (planId: string, status: PlanStatus, assignedUnits?: number) => {
      const now = new Date().toISOString();
      let planLabel = planId;
      setPlans((prev) => {
        const next = prev.map((plan) => {
          if (plan.id !== planId) return plan;
          planLabel = `${plan.id} · ${plan.title}`;
          return {
            ...plan,
            status,
            assignedUnits: assignedUnits !== undefined ? assignedUnits : plan.assignedUnits,
            updatedAt: now,
          };
        });
        storage.savePlans(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Set response plan status to ${status}`,
          'Response Plan',
          planLabel
        );
      }
    },
    [currentUser, appendActivity]
  );

  const addResponsePlan = useCallback(
    (input: Omit<ResponsePlan, 'id' | 'updatedAt'>): ResponsePlan => {
      const now = new Date().toISOString();
      const created: ResponsePlan = {
        ...input,
        id: `PLN-${Math.floor(405 + Math.random() * 590)}`,
        updatedAt: now,
      };
      setPlans((prev) => {
        const next = [created, ...prev];
        storage.savePlans(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          'Created emergency response plan',
          'Response Plan',
          `${created.id} · ${created.title}`
        );
      }
      return created;
    },
    [currentUser, appendActivity]
  );

  const addImageryAnalysis = useCallback(
    (input: Omit<ImageryAnalysis, 'id' | 'analyzedAt'>): ImageryAnalysis => {
      const now = new Date().toISOString();
      const created: ImageryAnalysis = {
        ...input,
        id: `IMG-${Math.floor(905 + Math.random() * 90)}`,
        analyzedAt: now,
      };
      setAnalyses((prev) => {
        const next = [created, ...prev];
        storage.saveAnalyses(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Ran ${created.sourceType} spectral detection (${created.detectedType}, ${created.confidence}% confidence)`,
          'Imagery',
          `${created.id} · ${created.locationName}`
        );
      }
      return created;
    },
    [currentUser, appendActivity]
  );

  const linkAnalysisToIncident = useCallback((analysisId: string, incidentId: string) => {
    setAnalyses((prev) => {
      const next = prev.map((a) =>
        a.id === analysisId ? { ...a, linkedIncidentId: incidentId } : a
      );
      storage.saveAnalyses(next);
      return next;
    });
  }, []);

  const addReport = useCallback(
    (input: Omit<DisasterReport, 'id' | 'createdAt'>): DisasterReport => {
      const now = new Date().toISOString();
      const created: DisasterReport = {
        ...input,
        id: `REP-2026-${Math.floor(120 + Math.random() * 870)}`,
        createdAt: now,
      };
      setReports((prev) => {
        const next = [created, ...prev];
        storage.saveReports(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Generated ${created.disasterType} assessment report`,
          'Report',
          `${created.id} · ${created.title}`
        );
      }
      return created;
    },
    [currentUser, appendActivity]
  );

  const updateReportStatus = useCallback(
    (reportId: string, status: ReportStatus) => {
      let label = reportId;
      setReports((prev) => {
        const next = prev.map((r) => {
          if (r.id !== reportId) return r;
          label = `${r.id} · ${r.title}`;
          return { ...r, status };
        });
        storage.saveReports(next);
        return next;
      });
      if (currentUser) {
        appendActivity(currentUser.name, currentUser.role, `Marked report as ${status}`, 'Report', label);
      }
    },
    [currentUser, appendActivity]
  );

  const deleteReport = useCallback(
    (reportId: string) => {
      let label = reportId;
      setReports((prev) => {
        const target = prev.find((r) => r.id === reportId);
        if (target) label = `${target.id} · ${target.title}`;
        const next = prev.filter((r) => r.id !== reportId);
        storage.saveReports(next);
        return next;
      });
      if (currentUser) {
        appendActivity(currentUser.name, currentUser.role, 'Deleted report record', 'Admin', label);
      }
    },
    [currentUser, appendActivity]
  );

  const createUserByAdmin = useCallback(
    (input: RegisterInput): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 6) {
        return { ok: false, error: 'Name, valid email, and password (min 6 chars) are required.' };
      }
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'Email address is already registered.' };
      }
      const created: User = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: normalized,
        password: input.password,
        role: input.role,
        organization: input.organization.trim() || `${input.role} Division`,
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      const nextUsers = [created, ...users];
      setUsers(nextUsers);
      storage.saveUsers(nextUsers);
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Provisioned user account (${created.role})`,
          'Admin',
          `${created.name} · ${created.email}`
        );
      }
      return { ok: true, user: created };
    },
    [users, currentUser, appendActivity]
  );

  const updateUserRoleAndStatus = useCallback(
    (userId: string, role: UserRole, status: UserStatus) => {
      let targetLabel = userId;
      setUsers((prev) => {
        const next = prev.map((u) => {
          if (u.id !== userId) return u;
          targetLabel = `${u.name} (${u.email})`;
          return { ...u, role, status };
        });
        storage.saveUsers(next);
        return next;
      });
      if (currentUser) {
        appendActivity(
          currentUser.name,
          currentUser.role,
          `Updated user permissions to ${role} / ${status}`,
          'Admin',
          targetLabel
        );
      }
    },
    [currentUser, appendActivity]
  );

  const deleteUserByAdmin = useCallback(
    (userId: string) => {
      if (currentUser && currentUser.id === userId) return;
      let targetLabel = userId;
      setUsers((prev) => {
        const target = prev.find((u) => u.id === userId);
        if (target) targetLabel = `${target.name} (${target.email})`;
        const next = prev.filter((u) => u.id !== userId);
        storage.saveUsers(next);
        return next;
      });
      if (currentUser) {
        appendActivity(currentUser.name, currentUser.role, 'Removed operator account', 'Admin', targetLabel);
      }
    },
    [currentUser, appendActivity]
  );

  const resetDemoWorkspace = useCallback(() => {
    resetAllDemoData();
    const freshUsers = storage.getUsers();
    setUsers(freshUsers);
    setIncidents(storage.getIncidents());
    setPlans(storage.getPlans());
    setAnalyses(storage.getAnalyses());
    setReports(storage.getReports());
    setActivityLog(storage.getActivity());
    if (currentUser) {
      const matched = freshUsers.find((u) => u.email === currentUser.email) ?? freshUsers[0];
      storage.setSessionUserId(matched.id);
      setCurrentUser(matched);
    }
  }, [currentUser]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        incidents,
        plans,
        analyses,
        reports,
        activityLog,
        login,
        register,
        demoLoginAsRole,
        logout,
        addIncident,
        updateIncidentStatus,
        addIncidentNote,
        toggleChecklistItem,
        updatePlanStatus,
        addResponsePlan,
        addImageryAnalysis,
        linkAnalysisToIncident,
        addReport,
        updateReportStatus,
        deleteReport,
        createUserByAdmin,
        updateUserRoleAndStatus,
        deleteUserByAdmin,
        resetDemoWorkspace,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
