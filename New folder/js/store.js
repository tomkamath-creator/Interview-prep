// Reactive state store with localStorage persistence + JSON Export/Import + GitHub Gist Cloud Sync

const STORAGE_KEY = 'devprep_hub_state_v1';

const defaultState = {
  theme: 'dark',
  codeLang: 'csharp', // 'csharp' | 'cpp'
  activeTab: 'dashboard', // 'dashboard' | 'dsa' | 'planner' | 'tutorials' | 'questpond' | 'cheatsheet' | 'revision' | 'quiz' | 'sync'
  dsaStatus: {}, // { [problemId]: 'todo' | 'attempted' | 'solved' }
  revisionIds: [], // string[] of problem/lesson/questpond IDs starred for revision
  notes: {}, // { [itemId]: string }
  completedLessons: [], // string[]
  masteredQuestpond: [], // string[]
  plannerConfig: {
    weeks: 8,
    hoursPerWeek: 10,
    difficulty: 'balanced', // 'foundation' | 'balanced' | 'interview'
    includeWeb: true,
    includeQuestpond: true
  },
  flashcardMastered: [], // string[]
  completedProjectSteps: [], // string[]
  quizHistory: [], // { date: string, track: string, score: number, total: number, timeSec: number }[]
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  gistConfig: {
    token: '',
    gistId: '',
    lastSynced: null
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(defaultState),
      ...parsed,
      plannerConfig: { ...defaultState.plannerConfig, ...(parsed.plannerConfig || {}) },
      gistConfig: { ...defaultState.gistConfig, ...(parsed.gistConfig || {}) }
    };
    // Update daily streak
    const today = new Date().toISOString().slice(0, 10);
    if (merged.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      merged.streakDays = merged.lastActiveDate === yesterday ? (merged.streakDays || 0) + 1 : 1;
      merged.lastActiveDate = today;
    }
    return merged;
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to persist state:', e);
  }
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setState(updater) {
  const next = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
  state = next;
  persist();
  listeners.forEach(fn => fn(state));
}

export function toggleTheme() {
  setState(s => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
}

export function setCodeLang(lang) {
  setState(s => ({ ...s, codeLang: lang }));
}

export function setActiveTab(tab) {
  setState(s => ({ ...s, activeTab: tab }));
}

export function setDsaStatus(id, status) {
  setState(s => ({
    ...s,
    dsaStatus: { ...s.dsaStatus, [id]: status }
  }));
}

export function toggleRevision(id) {
  setState(s => {
    const exists = s.revisionIds.includes(id);
    return {
      ...s,
      revisionIds: exists ? s.revisionIds.filter(x => x !== id) : [...s.revisionIds, id]
    };
  });
}

export function saveNote(id, text) {
  setState(s => ({
    ...s,
    notes: { ...s.notes, [id]: text }
  }));
}

export function toggleLessonComplete(id) {
  setState(s => {
    const exists = s.completedLessons.includes(id);
    return {
      ...s,
      completedLessons: exists ? s.completedLessons.filter(x => x !== id) : [...s.completedLessons, id]
    };
  });
}

export function toggleQuestpondMastered(id) {
  setState(s => {
    const exists = s.masteredQuestpond.includes(id);
    return {
      ...s,
      masteredQuestpond: exists ? s.masteredQuestpond.filter(x => x !== id) : [...s.masteredQuestpond, id]
    };
  });
}

export function toggleFlashcardMastered(id) {
  setState(s => {
    const exists = s.flashcardMastered.includes(id);
    return {
      ...s,
      flashcardMastered: exists ? s.flashcardMastered.filter(x => x !== id) : [...s.flashcardMastered, id]
    };
  });
}

export function toggleProjectStep(id) {
  setState(s => {
    const list = s.completedProjectSteps || [];
    const exists = list.includes(id);
    return {
      ...s,
      completedProjectSteps: exists ? list.filter(x => x !== id) : [...list, id]
    };
  });
}

export function recordQuizResult(result) {
  setState(s => ({
    ...s,
    quizHistory: [result, ...s.quizHistory].slice(0, 30)
  }));
}

export function exportProgressJSON() {
  const exportObj = { ...state };
  // Never export GitHub token in plain JSON backup
  exportObj.gistConfig = { ...state.gistConfig, token: '' };
  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `devprep-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importProgressJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  setState(s => ({
    ...structuredClone(defaultState),
    ...parsed,
    gistConfig: s.gistConfig // preserve current device's gist token
  }));
}

export async function pushToGitHubGist() {
  const { token, gistId } = state.gistConfig;
  if (!token) throw new Error('Please enter a GitHub Personal Access Token (with gist scope).');

  const payloadData = { ...state, gistConfig: { gistId, lastSynced: new Date().toISOString() } };
  const body = {
    description: 'DevPrep Hub — Study Progress & Notes Sync',
    public: false,
    files: {
      'devprep-progress.json': {
        content: JSON.stringify(payloadData, null, 2)
      }
    }
  };

  const url = gistId ? `https://api.github.com/gists/${gistId}` : 'https://api.github.com/gists';
  const method = gistId ? 'PATCH' : 'POST';

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub API error (${res.status})`);
  }

  const data = await res.json();
  const now = new Date().toISOString();
  setState(s => ({
    ...s,
    gistConfig: { ...s.gistConfig, gistId: data.id, lastSynced: now }
  }));
  return data.id;
}

export async function pullFromGitHubGist() {
  const { token, gistId } = state.gistConfig;
  if (!token || !gistId) throw new Error('Both GitHub Token and Gist ID are required to pull.');

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json'
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub API error (${res.status})`);
  }

  const data = await res.json();
  const file = data.files?.['devprep-progress.json'];
  if (!file?.content) throw new Error('No devprep-progress.json found in this Gist.');

  const remoteState = JSON.parse(file.content);
  setState(s => ({
    ...structuredClone(defaultState),
    ...remoteState,
    gistConfig: {
      token: s.gistConfig.token,
      gistId: s.gistConfig.gistId,
      lastSynced: new Date().toISOString()
    }
  }));
}
