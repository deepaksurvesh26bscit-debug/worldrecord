import { INITIAL_ASSESSMENTS } from '../data/assessmentData';

const DB_KEYS = {
  userProfile: 'riskora_user_profile_v1',
  assessments: 'riskora_assessments_v1',
  snapshots: 'riskora_snapshots_v1',
  followUpChecklist: 'riskora_followup_checklist_v1',
  theme: 'riskora_theme_v1',
};

export const DEFAULT_USER_PROFILE = {
  id: 'user-default',
  fullName: 'Homeowner',
  email: '',
  phone: '',
  role: 'Homeowner',
  emergencyContactName: '',
  emergencyContactPhone: '',
  updatedAt: new Date().toISOString(),
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadUserProfile() {
  const saved = safeRead(DB_KEYS.userProfile, null);
  if (saved && typeof saved === 'object') {
    return { ...DEFAULT_USER_PROFILE, ...saved };
  }
  return DEFAULT_USER_PROFILE;
}

export function saveUserProfile(profile) {
  const payload = {
    ...DEFAULT_USER_PROFILE,
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  return safeWrite(DB_KEYS.userProfile, payload);
}

export function loadAssessments() {
  const saved = safeRead(DB_KEYS.assessments, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  return INITIAL_ASSESSMENTS;
}

export function saveAssessments(assessments) {
  return safeWrite(DB_KEYS.assessments, assessments);
}

export const INITIAL_SNAPSHOTS = [
  {
    id: 'snap-seed-2',
    propertyId: 'home-primary',
    propertyName: 'Maple Street Residence',
    score: 76,
    riskLabel: 'Moderate Risk',
    completionPct: 95,
    safeCount: 25,
    openCount: 11,
    createdAt: '2026-12-15T10:30:00.000Z',
  },
  {
    id: 'snap-seed-1',
    propertyId: 'home-primary',
    propertyName: 'Maple Street Residence',
    score: 62,
    riskLabel: 'Elevated Risk',
    completionPct: 84,
    safeCount: 21,
    openCount: 14,
    createdAt: '2026-11-02T16:15:00.000Z',
  },
];

export function loadSnapshots() {
  const saved = safeRead(DB_KEYS.snapshots, null);
  return Array.isArray(saved) ? saved : INITIAL_SNAPSHOTS;
}

export function saveSnapshots(snapshots) {
  return safeWrite(DB_KEYS.snapshots, snapshots);
}

export function loadFollowUpChecklist() {
  const saved = safeRead(DB_KEYS.followUpChecklist, {});
  return saved && typeof saved === 'object' ? saved : {};
}

export function saveFollowUpChecklistForProperty(propertyId, checklistTasks) {
  const current = loadFollowUpChecklist();
  const serialized = checklistTasks.map((task) => ({
    id: task.id,
    title: task.title,
    categoryId: task.categoryId,
    priorityTier: task.priorityTier,
    priorityScore: task.priorityScore,
    followUpType: task.followUpType,
    taskStatus: task.taskStatus,
    mitigated: Boolean(task.mitigated),
    note: task.note || '',
    updatedAt: new Date().toISOString(),
  }));

  return safeWrite(DB_KEYS.followUpChecklist, {
    ...current,
    [propertyId]: serialized,
  });
}

export function loadThemePreference() {
  try {
    const saved = localStorage.getItem(DB_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveThemePreference(theme) {
  try {
    localStorage.setItem(DB_KEYS.theme, theme);
    return true;
  } catch {
    return false;
  }
}

export function exportFullDatabase() {
  return {
    exportedAt: new Date().toISOString(),
    version: 'riskora-db-v1',
    userProfile: loadUserProfile(),
    assessments: loadAssessments(),
    snapshots: loadSnapshots(),
    followUpChecklist: loadFollowUpChecklist(),
  };
}

export function resetAllStorage() {
  try {
    localStorage.removeItem(DB_KEYS.userProfile);
    localStorage.removeItem(DB_KEYS.assessments);
    localStorage.removeItem(DB_KEYS.snapshots);
    localStorage.removeItem(DB_KEYS.followUpChecklist);
    return true;
  } catch {
    return false;
  }
}
