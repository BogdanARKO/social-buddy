import { AppState, DayEntry, LessonProgress } from './types';
import { getAuthUser } from './auth';

const USER_STORAGE_PREFIX = 'social-buddy-data-user-';

export const DEFAULT_DAILY_GOAL_MINUTES = 150; // 2h 30m

/** Formats a Date as YYYY-MM-DD in the user's local timezone (avoids UTC day-shift bugs). */
export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Realistic starter data so the student immediately sees the charts & statistics in action
function createInitialEntries(): DayEntry[] {
  const entries: DayEntry[] = [];
  const today = new Date();

  const sampleValues = [
    { offset: 13, h: 4, m: 15, w: 2, note: 'Lange auf TikTok gewesen' },
    { offset: 12, h: 3, m: 45, w: 3, note: 'Hausaufgaben gemacht' },
    { offset: 11, h: 3, m: 30, w: 3, note: 'Normaler Schultag' },
    { offset: 10, h: 4, m: 0, w: 2, note: 'Abends viel gescrollt' },
    { offset: 9, h: 2, m: 50, w: 4, note: 'Sport am Nachmittag' },
    { offset: 8, h: 3, m: 20, w: 3, note: 'Mit Freunden getroffen' },
    { offset: 7, h: 3, m: 40, w: 3, note: 'Wochenende' },
    { offset: 6, h: 3, m: 15, w: 3, note: 'Montag, Schule' },
    { offset: 5, h: 2, m: 45, w: 4, note: 'Handy abends früher weggelegt' },
    { offset: 4, h: 4, m: 10, w: 2, note: 'Etwas gestresst' },
    { offset: 3, h: 2, m: 15, w: 5, note: '5-Minuten-Pause ausprobiert' },
    { offset: 2, h: 2, m: 50, w: 4, note: 'Guter Tag, viel draußen' },
    { offset: 1, h: 2, m: 30, w: 4, note: 'Fokusmodus getestet' },
    { offset: 0, h: 2, m: 0, w: 4, note: 'Bewusster Umgang gelingt besser' },
  ];

  for (const s of sampleValues) {
    const d = new Date(today);
    d.setDate(d.getDate() - s.offset);
    const dateStr = toLocalDateString(d);
    entries.push({
      id: `sample-${s.offset}`,
      date: dateStr,
      screenTimeHours: s.h,
      screenTimeMinutes: s.m,
      wellbeing: s.w,
      note: s.note,
      createdAt: d.toISOString(),
    });
  }

  return entries.sort((a, b) => a.date.localeCompare(b.date));
}

export const defaultState: AppState = {
  entries: createInitialEntries(),
  lessonProgress: [
    { lessonId: 'gehirn', completed: true, quizPassed: true, completedAt: new Date().toISOString() },
  ],
  selfCheckScores: [14],
  lastSelfCheck: undefined,
  dailyChallengeCompleted: undefined,
  exercisesCompleted: ['handypause'],
  dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
  focusSessionsCompleted: 0,
};

export function getFreshState(): AppState {
  return {
    entries: [],
    lessonProgress: [],
    selfCheckScores: [],
    lastSelfCheck: undefined,
    dailyChallengeCompleted: undefined,
    exercisesCompleted: [],
    dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    focusSessionsCompleted: 0,
    eyeBreaksCompleted: 0,
  };
}

export function loadState(username: string | null = getAuthUser()): AppState {
  // Only load persisted data if the user is logged into an account!
  if (!username) {
    return getFreshState();
  }
  try {
    const raw = localStorage.getItem(USER_STORAGE_PREFIX + username);
    if (!raw) {
      const fresh = getFreshState();
      saveState(fresh, username);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    return { ...getFreshState(), ...parsed };
  } catch {
    return getFreshState();
  }
}

let syncTimer: number | null = null;

export function saveState(state: AppState, username: string | null = getAuthUser()): void {
  // Do NOT persist anything on disk/cookies/server when logged out!
  if (!username) return;

  try {
    localStorage.setItem(USER_STORAGE_PREFIX + username, JSON.stringify(state));
  } catch (e) {
    console.error('Could not save state:', e);
  }

  // Asynchronous background sync to /api/state?user=...
  if (typeof window !== 'undefined') {
    if (syncTimer) window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(() => {
      fetch(`/api/state?user=${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {
        // Offline or static preview
      });
    }, 400);
  }
}

export async function fetchServerState(username: string | null = getAuthUser()): Promise<AppState | null> {
  if (!username) return null;
  try {
    const res = await fetch(`/api/state?user=${encodeURIComponent(username)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; state?: Partial<AppState> | null };
    if (data?.ok && data.state && Array.isArray(data.state.entries)) {
      return { ...getFreshState(), ...data.state };
    }
  } catch {
    // Ignore if backend is unavailable
  }
  return null;
}

export function addEntry(state: AppState, entry: Omit<DayEntry, 'id' | 'createdAt'>): AppState {
  const newEntry: DayEntry = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  // Replace if same date exists
  const filtered = state.entries.filter((e) => e.date !== entry.date);
  return { ...state, entries: [...filtered, newEntry].sort((a, b) => a.date.localeCompare(b.date)) };
}

export function updateLessonProgress(state: AppState, progress: LessonProgress): AppState {
  const filtered = state.lessonProgress.filter((p) => p.lessonId !== progress.lessonId);
  return { ...state, lessonProgress: [...filtered, progress] };
}

export function saveSelfCheckResult(
  state: AppState,
  score: number,
  answers: number[],
): AppState {
  const result = {
    date: new Date().toISOString(),
    score,
    answers,
  };
  return {
    ...state,
    lastSelfCheck: result.date,
    lastSelfCheckResult: result,
    selfCheckScores: [...state.selfCheckScores, score],
  };
}

export function getLast7Days(entries: DayEntry[]): DayEntry[] {
  const today = new Date();
  const days: DayEntry[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateString(d);
    const entry = entries.find((e) => e.date === dateStr);
    if (entry) days.push(entry);
  }
  return days;
}

export function getScreenTimeDecimal(entry: DayEntry): number {
  return entry.screenTimeHours + entry.screenTimeMinutes / 60;
}

export function getScreenTimeTotalMinutes(entry: DayEntry): number {
  return entry.screenTimeHours * 60 + entry.screenTimeMinutes;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function getWeekday(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('de-DE', { weekday: 'short' });
}

export function getTodayString(): string {
  return toLocalDateString(new Date());
}

export function getAvgWellbeing(entries: DayEntry[]): number {
  if (!entries.length) return 0;
  return entries.reduce((s, e) => s + e.wellbeing, 0) / entries.length;
}

export function getAvgScreenTime(entries: DayEntry[]): number {
  if (!entries.length) return 0;
  return entries.reduce((s, e) => s + getScreenTimeDecimal(e), 0) / entries.length;
}

export function formatHoursMinutes(decimalHours: number): string {
  const totalMinutes = Math.round(decimalHours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

// Compares current week (0-6 days ago) with previous week (7-13 days ago)
export function getWeeklyComparison(entries: DayEntry[]): {
  diffHours: number;
  diffPercent: number;
  isLess: boolean;
  prevAvg: number;
  currAvg: number;
} {
  const today = new Date();

  const currentWeekCutoff = new Date(today);
  currentWeekCutoff.setDate(currentWeekCutoff.getDate() - 6);
  const currentWeekStr = toLocalDateString(currentWeekCutoff);

  const prevWeekCutoff = new Date(today);
  prevWeekCutoff.setDate(prevWeekCutoff.getDate() - 13);
  const prevWeekStr = toLocalDateString(prevWeekCutoff);

  const currentEntries = entries.filter((e) => e.date >= currentWeekStr);
  const prevEntries = entries.filter((e) => e.date >= prevWeekStr && e.date < currentWeekStr);

  const currAvg = getAvgScreenTime(currentEntries);
  const prevAvg = getAvgScreenTime(prevEntries);

  if (prevAvg === 0) {
    return { diffHours: 0, diffPercent: 0, isLess: false, prevAvg: 0, currAvg };
  }

  const diffHours = currAvg - prevAvg;
  const diffPercent = Math.round(((currAvg - prevAvg) / prevAvg) * 100);

  return {
    diffHours: parseFloat(diffHours.toFixed(1)),
    diffPercent: Math.abs(diffPercent),
    isLess: diffHours < 0,
    prevAvg: parseFloat(prevAvg.toFixed(1)),
    currAvg: parseFloat(currAvg.toFixed(1)),
  };
}

/** Calculates consecutive logging days and consecutive days within the screen-time goal. */
export function getStreaks(
  entries: DayEntry[],
  goalMinutes: number = DEFAULT_DAILY_GOAL_MINUTES,
): { logStreak: number; goalStreak: number } {
  const entryMap = new Map(entries.map((e) => [e.date, e]));
  const today = new Date();

  let logStreak = 0;
  let goalStreak = 0;
  let logBroken = false;
  let goalBroken = false;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateString(d);
    const entry = entryMap.get(dateStr);

    if (!entry) {
      // Allow today to be unlogged yet without breaking yesterday's streak
      if (i === 0) continue;
      break;
    }

    if (!logBroken) logStreak++;
    if (!goalBroken) {
      if (getScreenTimeTotalMinutes(entry) <= goalMinutes) {
        goalStreak++;
      } else {
        goalBroken = true;
      }
    }
    if (logBroken && goalBroken) break;
  }

  return { logStreak, goalStreak };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
}

export function getAchievements(state: AppState): Achievement[] {
  const goalMinutes = state.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES;
  const { logStreak, goalStreak } = getStreaks(state.entries, goalMinutes);
  const completedLessons = state.lessonProgress.filter((l) => l.completed).length;

  return [
    {
      id: 'first-entry',
      title: 'Erster Schritt',
      description: 'Mindestens 1 Tag im Tracker erfasst',
      emoji: '🌱',
      unlocked: state.entries.length >= 1,
    },
    {
      id: 'week-tracker',
      title: 'Dranbleiber',
      description: '7 Tage in Folge getrackt',
      emoji: '🔥',
      unlocked: logStreak >= 7,
    },
    {
      id: 'goal-master',
      title: 'Im grünen Bereich',
      description: '3 Tage in Folge unter dem Tagesziel',
      emoji: '🎯',
      unlocked: goalStreak >= 3,
    },
    {
      id: 'knowledge-seeker',
      title: 'Wissens-Explorer',
      description: '3 Lektionen in der Lernzone abgeschlossen',
      emoji: '🧠',
      unlocked: completedLessons >= 3,
    },
    {
      id: 'mindful-mind',
      title: 'Achtsamkeits-Profi',
      description: '3 Übungen oder Fokus-Timer absolviert',
      emoji: '🧘',
      unlocked: state.exercisesCompleted.length >= 3 || (state.focusSessionsCompleted ?? 0) >= 1,
    },
    {
      id: 'self-aware',
      title: 'Selbstreflektiert',
      description: 'Selbstcheck durchgeführt',
      emoji: '✨',
      unlocked: state.selfCheckScores.length >= 1 && Boolean(state.lastSelfCheckResult),
    },
  ];
}
