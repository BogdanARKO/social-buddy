import { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { RealisticClockIcon } from '../components/RealisticIcons';
import FocusTimer from '../components/FocusTimer';
import { AppState } from '../types';
import { saveState } from '../storage';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

interface HelpProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function Help({ state, setState }: HelpProps) {
  const { lang, t } = useI18n();
  const loc = CORE_LOCALES[lang].help;
  const exercises = loc.exercises;
  const [expandedId, setExpandedId] = useState<string | null>('handypause');

  const isCompleted = (id: string) => state.exercisesCompleted.includes(id);

  const toggleExercise = (id: string) => {
    const nextList = isCompleted(id)
      ? state.exercisesCompleted.filter((e) => e !== id)
      : [...state.exercisesCompleted, id];

    const updated = { ...state, exercisesCompleted: nextList };
    saveState(updated);
    setState(updated);
  };

  const completedCount = exercises.filter((e) => isCompleted(e.id)).length;
  const progressPct = Math.round((completedCount / exercises.length) * 100);

  const handleFocusComplete = () => {
    const updated = {
      ...state,
      focusSessionsCompleted: (state.focusSessionsCompleted ?? 0) + 1,
    };
    saveState(updated);
    setState(updated);
  };

  return (
    <div className="fade-in space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="tag mb-2">{t('help.tag')}</div>
          <h1 className="page-title">{t('help.title')}</h1>
          <p className="page-subtitle">
            {t('help.subtitle')}
          </p>
        </div>

        <div className="card py-2.5 px-4 self-start sm:self-auto flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-100 text-emerald-800 font-extrabold text-sm">
            {completedCount}/{exercises.length}
          </div>
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
              {t('help.tried')}
            </div>
            <div className="text-[11px] text-slate-500">{progressPct}%</div>
          </div>
        </div>
      </div>

      {/* Live Focus & Breathing Timer */}
      <FocusTimer
        sessionsCompleted={state.focusSessionsCompleted ?? 0}
        onSessionComplete={handleFocusComplete}
      />

      {/* Progress Bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between text-xs font-bold mb-2" style={{ color: 'var(--ink)' }}>
          <span>{t('help.progressTitle')}</span>
          <span>{completedCount} / {exercises.length}</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--raised)' }}>
          <div
            className="flow-meter h-full rounded-full transition-[width] duration-200"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-3.5">
        {exercises.map((ex) => {
          const isDone = isCompleted(ex.id);
          const isOpen = expandedId === ex.id;

          return (
            <div
              key={ex.id}
              className="card"
              style={{
                borderColor: isDone || isOpen ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {/* Header Row */}
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleExercise(ex.id)}
                  className="mt-0.5 flex-shrink-0 cursor-pointer"
                  style={{ color: isDone ? 'var(--accent)' : 'var(--ink-muted)' }}
                  aria-label={isDone ? loc.unmarkAria : loc.markAria}
                >
                  {isDone ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Circle size={22} />
                  )}
                </button>

                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => setExpandedId(isOpen ? null : ex.id)}
                >
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span
                      className={`text-sm sm:text-base font-bold ${isDone ? 'line-through' : ''}`}
                      style={{ color: isDone ? 'var(--ink-muted)' : 'var(--ink)' }}
                    >
                      {ex.title}
                    </span>
                    <span className="tag text-[10px]">{ex.tag}</span>
                    {isDone && (
                      <span className="tag tag-accent text-[10px]">
                        {loc.doneBadge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    <RealisticClockIcon size={15} />
                    <span className="font-semibold" style={{ color: 'var(--ink)' }}>{ex.duration}</span>
                    <span>·</span>
                    <span className="truncate">{ex.shortDesc}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : ex.id)}
                  className="p-1 transition-colors flex-shrink-0 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label={isOpen ? loc.collapseAria : loc.expandAria}
                >
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              </div>

              {/* Collapsible Content */}
              {isOpen && (
                <div className="mt-4 pt-4 border-t space-y-4 fade-in" style={{ borderColor: 'var(--border-hairline)' }}>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                    {ex.description}
                  </p>

                  {/* Step by Step Guide */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--ink-secondary)' }}>
                      {t('help.stepsTitle')}
                    </h4>
                    <div className="space-y-2">
                      {ex.steps.map((st, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 text-xs sm:text-sm leading-relaxed"
                        >
                          <span
                            className="w-5 h-5 rounded-md flex items-center justify-center font-bold text-[11px] flex-shrink-0 mt-0.5"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--ink)' }}
                          >
                            {sIdx + 1}
                          </span>
                          <span style={{ color: 'var(--ink)' }}>{st}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scientific Tip */}
                  {ex.scientificTip && (
                    <div
                      className="rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed border"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent)',
                        color: 'var(--ink)',
                      }}
                    >
                      <strong className="block mb-0.5" style={{ color: 'var(--accent)' }}>{t('help.scienceTitle')}</strong>
                      {ex.scientificTip}
                    </div>
                  )}

                  {/* Action Toggle Button */}
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExercise(ex.id)}
                      className={isDone ? 'btn-secondary text-xs' : 'btn-primary text-xs'}
                    >
                      {isDone ? t('help.unmarkTried') : t('help.markTried')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
