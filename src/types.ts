// Types for Social Buddy App

export interface DayEntry {
  id: string;
  date: string;
  screenTimeHours: number;
  screenTimeMinutes: number;
  wellbeing: number;
  note?: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
  completed: boolean;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  quizPassed: boolean;
  completedAt?: string;
}

export interface SelfCheckResult {
  date: string;
  score: number;
  answers: number[];
}

export interface AppState {
  entries: DayEntry[];
  lessonProgress: LessonProgress[];
  selfCheckScores: number[];
  lastSelfCheck?: string;
  lastSelfCheckResult?: SelfCheckResult;
  dailyChallengeCompleted?: string;
  exercisesCompleted: string[];
  dailyGoalMinutes?: number;
  focusSessionsCompleted?: number;
  eyeBreaksCompleted?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type NavSection = 'overview' | 'progress' | 'assistant' | 'selfcheck' | 'learn' | 'help' | 'eyecare' | 'about';
