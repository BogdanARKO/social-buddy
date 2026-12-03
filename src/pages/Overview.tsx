import React, { useState, useMemo } from 'react';
import {
  Plus,
  ChevronRight,
  Check,
  Sprout,
  Flame,
  Target,
  Brain,
  Wind,
  Award,
  ClipboardCheck,
  BookOpen,
  HeartHandshake,
} from 'lucide-react';
import DayEntryForm, { DayEntryFormData } from '../components/DayEntryForm';
import { AppState, DayEntry } from '../types';
import { useI18n } from '../i18n';
import {
  addEntry,
  saveState,
  getTodayString,
  getLast7Days,
  getScreenTimeDecimal,
  getScreenTimeTotalMinutes,
  getWeekday,
  getAvgWellbeing,
  getAvgScreenTime,
  formatHoursMinutes,
  toLocalDateString,
  getStreaks,
  getAchievements,
  DEFAULT_DAILY_GOAL_MINUTES,
} from '../storage';

interface OverviewProps {
  state: AppState;
  setState: (s: AppState) => void;
  onNavigate: (section: 'progress' | 'selfcheck' | 'learn' | 'help') => void;
}

const DAILY_CHALLENGES = [
  'Leg dein Smartphone beim Mittag- und Abendessen bewusst in einen anderen Raum.',
  'Mach eine 5-minütige Bildschirmpause und lass den Blick aus dem Fenster schweifen.',
  'Schreib drei Dinge auf, für die du heute dankbar bist – ganz ohne Tastatur.',
  'Schick einem guten Freund eine persönliche Nachricht, statt nur Stories zu swipen.',
  'Leg dein Smartphone heute Abend mindestens 45 Minuten vor dem Einschlafen zur Seite.',
  'Deaktiviere für heute alle Social-Media-Push-Mitteilungen und prüfe Apps gezielt.',
  'Lies 15 Minuten in einem Buch oder einer Zeitschrift ohne Bildschirm.',
  'Mach einen 10-Minuten-Spaziergang an der frischen Luft ohne Kopfhörer.',
  'Beobachte nach 15 Minuten Social Media kurz, ob es dir Energie gibt oder nimmt.',
  'Starte den Morgen mit einem Glas Wasser und Dehnen, bevor du die erste App öffnest.',
];

function getDailyChallenge(todayStr: string): string {
  const todayDate = new Date(todayStr + 'T00:00:00');
  const startOfYear = new Date(todayDate.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((todayDate.getTime() - startOfYear.getTime()) / 86400000);
  return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
}

const WELLBEING_LABELS = ['', 'Sehr belastet', 'Eher mäßig', 'Ausgeglichen', 'Gut gelaunt', 'Ausgezeichnet'];

const ACHIEVEMENT_ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  'first-entry': Sprout,
  'week-tracker': Flame,
  'goal-master': Target,
  'knowledge-seeker': Brain,
  'mindful-mind': Wind,
  'self-aware': Award,
};

function WeekOverviewChart({
  entries,
  todayStr,
  goalMinutes,
}: {
  entries: DayEntry[];
  todayStr: string;
  goalMinutes: number;
}) {
  const days = useMemo(() => {
    const base = new Date(todayStr + 'T00:00:00');
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(d.getDate() - 6 + i);
      const dateStr = toLocalDateString(d);
      const entry = entries.find((e) => e.date === dateStr);
      const isToday = i === 6;
      return { dateStr, entry, isToday, weekday: getWeekday(dateStr) };
    });
  }, [entries, todayStr]);

  const goalHours = goalMinutes / 60;
  const maxHours = Math.max(4.5, goalHours + 0.5, ...days.map((d) => (d.entry ? getScreenTimeDecimal(d.entry) : 0)));
  const goalLineBottomPct = Math.min(92, Math.round((goalHours / maxHours) * 100));

  return (
    <div className="relative pt-4 pb-1">
      <div className="relative flex gap-3 items-end" style={{ height: 140 }}>
        {/* Goal threshold line */}
        <div
          className="absolute left-0 right-0 border-t border-dashed pointer-events-none flex justify-end"
          style={{
            bottom: `${Math.round((goalLineBottomPct / 100) * 108) + 24}px`,
            borderColor: 'var(--border-strong)',
          }}
        >
          <span
            className="text-[11px] font-medium -mt-4 px-1.5 rounded tabular-nums"
            style={{ color: 'var(--ink-muted)', backgroundColor: 'var(--surface)' }}
          >
            Ziel {formatHoursMinutes(goalHours)}
          </span>
        </div>

        {days.map(({ dateStr, entry, isToday, weekday }) => {
          const dec = entry ? getScreenTimeDecimal(entry) : 0;
          const barHeight = entry ? Math.max(12, Math.round((dec / maxHours) * 108)) : 6;
          const overGoal = entry ? getScreenTimeTotalMinutes(entry) > goalMinutes : false;

          return (
            <div key={dateStr} className="flex-1 flex flex-col items-center gap-2 group relative">
              {entry && (
                <div
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 border px-2 py-0.5 rounded-md pointer-events-none text-[11px] font-medium whitespace-nowrap z-10 tabular-nums"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                >
                  {entry.screenTimeHours}h {String(entry.screenTimeMinutes).padStart(2, '0')}m
                </div>
              )}

              <div className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {entry ? `${entry.wellbeing}/5` : '–'}
              </div>

              <div
                className="w-full bar-grow transition-[height,background-color] duration-200"
                style={{
                  height: `${barHeight}px`,
                  animationDelay: `${days.findIndex((x) => x.dateStr === dateStr) * 25}ms`,
                  borderRadius: '6px 6px 2px 2px',
                  backgroundColor: !entry
                    ? 'var(--raised)'
                    : isToday
                      ? 'var(--accent)'
                      : overGoal
                        ? 'var(--warn)'
                        : 'var(--ink-muted)',
                }}
              />

              <span
                className="text-xs"
                style={{
                  color: isToday ? 'var(--ink)' : 'var(--ink-muted)',
                  fontWeight: isToday ? 600 : 400,
                }}
              >
                {weekday}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Overview({ state, setState, onNavigate }: OverviewProps) {
  const { t } = useI18n();
  const [showForm, setShowForm] = useState(false);
  const [saved, setSaved] = useState(false);

  const todayStr = getTodayString();
  const todayEntry = state.entries.find((e) => e.date === todayStr);
  const last7 = getLast7Days(state.entries);
  const avgWellbeing = getAvgWellbeing(last7);
  const avgScreen = getAvgScreenTime(last7);
  const challenge = getDailyChallenge(todayStr);
  const challengeDone = state.dailyChallengeCompleted === todayStr;

  const goalMinutes = state.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES;
  const { logStreak, goalStreak } = getStreaks(state.entries, goalMinutes);
  const achievements = getAchievements(state);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const todayMinutes = todayEntry ? getScreenTimeTotalMinutes(todayEntry) : 0;
  const withinGoal = todayEntry ? todayMinutes <= goalMinutes : true;

  const handleSave = (data: DayEntryFormData) => {
    const updated = addEntry(state, data);
    saveState(updated);
    setState(updated);
    setShowForm(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleChallengeToggle = () => {
    const updated = {
      ...state,
      dailyChallengeCompleted: challengeDone ? undefined : todayStr,
    };
    saveState(updated);
    setState(updated);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="fade-in flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="page-title">{t('overview.title')}</h1>
          <p className="page-subtitle">
            {t('overview.subtitle')}
          </p>
        </div>

        <button
          className="btn-primary self-start sm:self-auto"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={16} strokeWidth={1.75} />
          <span>{todayEntry ? t('overview.updateToday') : t('overview.addEntry')}</span>
        </button>
      </div>

      {saved && (
        <div
          className="rounded-lg px-4 py-2.5 text-sm font-medium fade-in flex items-center gap-2 border"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <Check size={16} strokeWidth={1.75} />
          <span>{t('overview.entrySaved')}</span>
        </div>
      )}

      {showForm && (
        <DayEntryForm
          initialEntry={todayEntry ?? null}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* 4 Compact Stat Cards — numbers & quiet comparison */}
      <div className="stagger-1 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card">
          <div className="stat-label mb-2">{t('overview.today')}</div>
          {todayEntry ? (
            <>
              <div className="stat-number">
                {todayEntry.screenTimeHours}h {String(todayEntry.screenTimeMinutes).padStart(2, '0')}m
              </div>
              <div className="text-xs mt-2 flex items-center gap-1.5" style={{ color: 'var(--ink-secondary)' }}>
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: withinGoal ? 'var(--accent)' : 'var(--warn)' }}
                />
                <span>
                  {withinGoal
                    ? `Im Ziel (≤ ${formatHoursMinutes(goalMinutes / 60)})`
                    : `Über Ziel (${formatHoursMinutes(goalMinutes / 60)})`}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="stat-number" style={{ color: 'var(--ink-muted)' }}>–</div>
              <button
                onClick={() => setShowForm(true)}
                className="text-xs font-medium mt-2 hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                {t('overview.addNow')}
              </button>
            </>
          )}
        </div>

        <div className="card">
          <div className="stat-label mb-2">{t('overview.wellbeing')}</div>
          {todayEntry ? (
            <>
              <div className="stat-number">
                {Number.isInteger(todayEntry.wellbeing)
                  ? todayEntry.wellbeing
                  : todayEntry.wellbeing.toFixed(1)}
                <span className="text-base font-normal" style={{ color: 'var(--ink-muted)' }}> / 5</span>
              </div>
              <div className="text-xs mt-2" style={{ color: 'var(--ink-secondary)' }}>
                {WELLBEING_LABELS[Math.min(5, Math.max(1, Math.round(todayEntry.wellbeing)))]}
              </div>
            </>
          ) : (
            <>
              <div className="stat-number" style={{ color: 'var(--ink-muted)' }}>–</div>
              <div className="text-xs mt-2" style={{ color: 'var(--ink-muted)' }}>
                {t('overview.visibleAfterEntry')}
              </div>
            </>
          )}
        </div>

        <div className="card">
          <div className="stat-label mb-2">{t('overview.daysTracked')}</div>
          <div className="stat-number">{state.entries.length}</div>
          <div className="text-xs mt-2 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            {logStreak} Tage in Folge
          </div>
        </div>

        <div className="card">
          <div className="stat-label mb-2">{t('overview.avg7')}</div>
          <div className="stat-number">{avgScreen ? formatHoursMinutes(avgScreen) : '–'}</div>
          <div className="text-xs mt-2 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Wohlbefinden {avgWellbeing ? `${avgWellbeing.toFixed(1)}/5` : '–'}
          </div>
        </div>
      </div>

      {/* Main Chart Moment */}
      <div className="stagger-2 card">
        <div className="flex items-center justify-between gap-4 mb-2">
          <div>
            <h2 className="text-base font-medium" style={{ color: 'var(--ink)' }}>
              {t('overview.last7Title')}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              {t('overview.last7Sub')}
            </p>
          </div>
          <button
            className="btn-secondary shrink-0"
            onClick={() => onNavigate('progress')}
          >
            <span>{t('overview.allCharts')}</span>
            <ChevronRight size={15} strokeWidth={1.5} className="rtl:rotate-180" />
          </button>
        </div>

        <WeekOverviewChart
          entries={state.entries}
          todayStr={todayStr}
          goalMinutes={goalMinutes}
        />

        <div
          className="flex flex-wrap items-center gap-5 mt-4 pt-3 border-t text-xs"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            <span>{t('overview.todayLegend')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--ink-muted)' }} />
            <span>{t('overview.inGoalLegend')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--warn)' }} />
            <span>{t('overview.overGoalLegend')}</span>
          </div>
        </div>
      </div>

      {/* Streaks & Achievements */}
      <div className="stagger-3 card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-medium" style={{ color: 'var(--ink)' }}>
              {t('overview.streaksTitle')}
            </h3>
            <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
              {unlockedCount} von {achievements.length} freigeschaltet
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#b8621b' }} />
              {logStreak} Tage Serie
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              {goalStreak} Tage im Ziel
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {achievements.map((ach) => {
            const Icon = ACHIEVEMENT_ICONS[ach.id] ?? Award;
            return (
              <div
                key={ach.id}
                className="p-3 rounded-lg border flex items-start gap-2.5 transition-colors duration-150"
                style={{
                  backgroundColor: ach.unlocked ? 'var(--raised)' : 'var(--surface)',
                  borderColor: ach.unlocked ? 'var(--accent)' : 'var(--border-hairline)',
                  opacity: ach.unlocked ? 1 : 0.55,
                }}
              >
                <span
                  className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ color: ach.unlocked ? 'var(--accent)' : 'var(--ink-muted)' }}
                >
                  <Icon size={16} strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate" style={{ color: 'var(--ink)' }}>
                    {ach.title}
                  </div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: 'var(--ink-muted)' }}>
                    {ach.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Challenge & Quick Links */}
      <div className="stagger-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 card flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="tag">{t('overview.dailyImpulse')}</span>
              {challengeDone && (
                <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  {t('overview.done')}
                </span>
              )}
            </div>
            <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--ink)' }}>
              {challenge}
            </p>
          </div>

          <div>
            <button
              onClick={handleChallengeToggle}
              className={challengeDone ? 'btn-secondary' : 'btn-primary'}
            >
              {challengeDone ? t('overview.undo') : t('overview.markDone')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 card space-y-1 p-2">
          <button
            onClick={() => onNavigate('selfcheck')}
            className="w-full px-3 py-2.5 rounded-lg text-start flex items-center gap-2.5 hover:bg-[var(--raised)] transition-colors cursor-pointer"
          >
            <ClipboardCheck size={16} strokeWidth={1.5} style={{ color: 'var(--ink-secondary)' }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>{t('nav.selfcheck')}</div>
              <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>{t('overview.selfcheckSub')}</div>
            </div>
            <ChevronRight size={15} strokeWidth={1.5} className="rtl:rotate-180 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          </button>

          <button
            onClick={() => onNavigate('learn')}
            className="w-full px-3 py-2.5 rounded-lg text-start flex items-center gap-2.5 hover:bg-[var(--raised)] transition-colors cursor-pointer"
          >
            <BookOpen size={16} strokeWidth={1.5} style={{ color: 'var(--ink-secondary)' }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>{t('nav.learn')}</div>
              <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>{t('overview.learnSub')}</div>
            </div>
            <ChevronRight size={15} strokeWidth={1.5} className="rtl:rotate-180 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          </button>

          <button
            onClick={() => onNavigate('help')}
            className="w-full px-3 py-2.5 rounded-lg text-start flex items-center gap-2.5 hover:bg-[var(--raised)] transition-colors cursor-pointer"
          >
            <HeartHandshake size={16} strokeWidth={1.5} style={{ color: 'var(--ink-secondary)' }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>{t('nav.help')}</div>
              <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>{t('overview.helpSub')}</div>
            </div>
            <ChevronRight size={15} strokeWidth={1.5} className="rtl:rotate-180 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          </button>
        </div>
      </div>
    </div>
  );
}
