import {
  SEED_ACTIVITY,
  SEED_ANALYSES,
  SEED_INCIDENTS,
  SEED_PLANS,
  SEED_REPORTS,
  SEED_USERS,
} from '../data/seedData';
import {
  ActivityLogEntry,
  DisasterIncident,
  DisasterReport,
  ImageryAnalysis,
  ResponsePlan,
  User,
} from '../types';

const KEYS = {
  users: 'taware_users_v1',
  sessionUserId: 'taware_session_user_id_v1',
  incidents: 'taware_incidents_v1',
  plans: 'taware_plans_v1',
  analyses: 'taware_analyses_v1',
  reports: 'taware_reports_v1',
  activity: 'taware_activity_v1',
  initialized: 'taware_initialized_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota gracefully
  }
}

export function ensureSeededStorage(): void {
  const alreadyInitialized = localStorage.getItem(KEYS.initialized);
  if (!alreadyInitialized) {
    writeJson(KEYS.users, SEED_USERS);
    writeJson(KEYS.incidents, SEED_INCIDENTS);
    writeJson(KEYS.plans, SEED_PLANS);
    writeJson(KEYS.analyses, SEED_ANALYSES);
    writeJson(KEYS.reports, SEED_REPORTS);
    writeJson(KEYS.activity, SEED_ACTIVITY);
    localStorage.setItem(KEYS.initialized, 'true');
  }
}

export function resetAllDemoData(): void {
  writeJson(KEYS.users, SEED_USERS);
  writeJson(KEYS.incidents, SEED_INCIDENTS);
  writeJson(KEYS.plans, SEED_PLANS);
  writeJson(KEYS.analyses, SEED_ANALYSES);
  writeJson(KEYS.reports, SEED_REPORTS);
  writeJson(KEYS.activity, SEED_ACTIVITY);
  localStorage.setItem(KEYS.initialized, 'true');
}

export const storage = {
  getUsers: (): User[] => {
    ensureSeededStorage();
    return readJson<User[]>(KEYS.users, SEED_USERS);
  },
  saveUsers: (users: User[]) => writeJson(KEYS.users, users),

  getSessionUserId: (): string | null => {
    return localStorage.getItem(KEYS.sessionUserId);
  },
  setSessionUserId: (userId: string | null) => {
    if (userId) {
      localStorage.setItem(KEYS.sessionUserId, userId);
    } else {
      localStorage.removeItem(KEYS.sessionUserId);
    }
  },

  getIncidents: (): DisasterIncident[] => {
    ensureSeededStorage();
    return readJson<DisasterIncident[]>(KEYS.incidents, SEED_INCIDENTS);
  },
  saveIncidents: (incidents: DisasterIncident[]) => writeJson(KEYS.incidents, incidents),

  getPlans: (): ResponsePlan[] => {
    ensureSeededStorage();
    return readJson<ResponsePlan[]>(KEYS.plans, SEED_PLANS);
  },
  savePlans: (plans: ResponsePlan[]) => writeJson(KEYS.plans, plans),

  getAnalyses: (): ImageryAnalysis[] => {
    ensureSeededStorage();
    return readJson<ImageryAnalysis[]>(KEYS.analyses, SEED_ANALYSES);
  },
  saveAnalyses: (analyses: ImageryAnalysis[]) => writeJson(KEYS.analyses, analyses),

  getReports: (): DisasterReport[] => {
    ensureSeededStorage();
    return readJson<DisasterReport[]>(KEYS.reports, SEED_REPORTS);
  },
  saveReports: (reports: DisasterReport[]) => writeJson(KEYS.reports, reports),

  getActivity: (): ActivityLogEntry[] => {
    ensureSeededStorage();
    return readJson<ActivityLogEntry[]>(KEYS.activity, SEED_ACTIVITY);
  },
  saveActivity: (entries: ActivityLogEntry[]) => writeJson(KEYS.activity, entries),
};
