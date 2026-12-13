import { useState } from 'react';
import {
  ChevronRight, ChevronLeft, Check, BookOpen, Brain, Lightbulb,
  CheckCircle2, XCircle, Zap
} from 'lucide-react';
import { RealisticTrophyIcon } from '../components/RealisticIcons';
import { AppState, LessonProgress } from '../types';
import { updateLessonProgress, saveState } from '../storage';
import { useI18n } from '../i18n';
import { LEARN_LOCALES } from '../locales/learn';

interface LearnProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function Learn({ state, setState }: LearnProps) {
  const { lang, t } = useI18n();
  const learnLoc = LEARN_LOCALES[lang];
  const ui = learnLoc.ui;
  const lessons = learnLoc.lessons;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'reading' | 'quiz'>('reading');
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const currentLesson = selectedId ? lessons.find((l) => l.id === selectedId) : null;
  const progressList = state.lessonProgress;

  const isCompleted = (id: string) => progressList.some((p) => p.lessonId === id && p.completed);
  const isQuizPassed = (id: string) => progressList.some((p) => p.lessonId === id && p.quizPassed);

  const handleOpenLesson = (id: string) => {
    setSelectedId(id);
    setActiveTab('reading');
    setQuizAnswers([]);
    setQuizSubmitted(false);
  };

  const handleSelectQuizOption = (qIdx: number, optIdx: number) => {
    if (quizSubmitted) return;
    const next = [...quizAnswers];
    next[qIdx] = optIdx;
    setQuizAnswers(next);
  };

  const handleCompleteQuiz = () => {
    if (!currentLesson) return;
    setQuizSubmitted(true);

    const allCorrect = currentLesson.quiz.every((q, idx) => quizAnswers[idx] === q.correct);

    const updatedProgress: LessonProgress = {
      lessonId: currentLesson.id,
      completed: true,
      quizPassed: allCorrect,
      completedAt: new Date().toISOString(),
    };

    const updated = updateLessonProgress(state, updatedProgress);
    saveState(updated);
    setState(updated);
  };

  const completedCount = lessons.filter((l) => isCompleted(l.id)).length;
  const progressPct = Math.round((completedCount / lessons.length) * 100);

  // VIEW 1: LESSON DETAIL
  if (currentLesson) {
    return (
      <div className="fade-in space-y-6 pb-8">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <button
            className="btn-secondary text-xs py-2 px-3.5"
            onClick={() => setSelectedId(null)}
          >
            <ChevronLeft size={16} /> {t('learn.back')}
          </button>

          <div className="flex items-center gap-2">
            <span className="tag">{currentLesson.tag}</span>
            <span className="text-xs font-semibold text-slate-500">{currentLesson.readTime}</span>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="page-title text-xl sm:text-2xl" style={{ color: 'var(--ink)' }}>
            {currentLesson.title}
          </h1>
          <p className="page-subtitle text-xs sm:text-sm mt-1">{currentLesson.summary}</p>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          className="inline-flex p-1 rounded-2xl border"
          style={{ backgroundColor: 'var(--raised)', borderColor: 'var(--border-hairline)' }}
        >
          <button
            onClick={() => setActiveTab('reading')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            style={{
              backgroundColor: activeTab === 'reading' ? 'var(--surface)' : 'transparent',
              color: activeTab === 'reading' ? 'var(--ink)' : 'var(--ink-secondary)',
              boxShadow: activeTab === 'reading' ? '0 2px 8px rgba(25, 75, 53, 0.08)' : 'none',
            }}
          >
            <BookOpen size={14} /> {ui.readTab}
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            style={{
              backgroundColor: activeTab === 'quiz' ? 'var(--surface)' : 'transparent',
              color: activeTab === 'quiz' ? 'var(--ink)' : 'var(--ink-secondary)',
              boxShadow: activeTab === 'quiz' ? '0 2px 8px rgba(25, 75, 53, 0.08)' : 'none',
            }}
          >
            <Zap size={14} /> {ui.quizTab} ({currentLesson.quiz.length})
          </button>
        </div>

        {/* TAB 1: READING CONTENT */}
        {activeTab === 'reading' && (
          <div className="card space-y-5">
            {currentLesson.content.map((sec, idx) => {
              if (sec.type === 'heading') {
                return (
                  <h3
                    key={idx}
                    className="text-base sm:text-lg font-bold pt-3"
                    style={{ color: 'var(--ink)' }}
                  >
                    {sec.content}
                  </h3>
                );
              }

              if (sec.type === 'fact') {
                return (
                  <div
                    key={idx}
                    className="rounded-2xl p-4 text-xs sm:text-sm leading-relaxed border"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent)',
                      color: 'var(--ink)',
                    }}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1" style={{ color: 'var(--accent)' }}>
                      <Lightbulb size={16} />
                      <span>{ui.factLabel}</span>
                    </div>
                    {sec.content}
                  </div>
                );
              }

              if (sec.type === 'example') {
                return (
                  <div
                    key={idx}
                    className="rounded-2xl p-4 text-xs sm:text-sm leading-relaxed border"
                    style={{
                      backgroundColor: 'var(--warn-soft)',
                      borderColor: 'rgba(224, 139, 79, 0.35)',
                      color: 'var(--warn)',
                    }}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1 text-orange-800">
                      <Brain size={16} />
                      <span>{ui.exampleLabel}</span>
                    </div>
                    {sec.content}
                  </div>
                );
              }

              return (
                <p key={idx} className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {sec.content}
                </p>
              );
            })}

            <div className="pt-4 border-t flex flex-wrap gap-3 items-center justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                {ui.quizCtaTitle}
              </div>
              <button className="btn-primary text-xs" onClick={() => setActiveTab('quiz')}>
                <span>{ui.quizTab}</span>
                <ChevronRight size={15} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: QUIZ */}
        {activeTab === 'quiz' && (
          <div className="space-y-5">
            {currentLesson.quiz.map((q, qIdx) => {
              const selectedOpt = quizAnswers[qIdx];
              return (
                <div key={qIdx} className="card space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="tag text-[10px]">{ui.questionLabel} {qIdx + 1}</span>
                    {quizSubmitted && (
                      <span className="text-xs font-bold">
                        {selectedOpt === q.correct ? (
                          <span className="text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 size={15} /> {ui.correctLabel}
                          </span>
                        ) : (
                          <span className="text-red-500 flex items-center gap-1">
                            <XCircle size={15} /> {ui.almostRightLabel}
                          </span>
                        )}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--ink)' }}>
                    {q.question}
                  </h3>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selectedOpt === optIdx;
                      const isCorrect = optIdx === q.correct;

                      let bg = 'var(--surface)';
                      let border = 'var(--border-hairline)';
                      let text = 'var(--ink)';

                      if (quizSubmitted) {
                        if (isCorrect) {
                          bg = 'var(--accent-soft)';
                          border = 'var(--accent)';
                          text = 'var(--ink)';
                        } else if (isChosen && !isCorrect) {
                          bg = '#FFEEEE';
                          border = '#E57373';
                          text = '#B71C1C';
                        }
                      } else if (isChosen) {
                        bg = 'var(--accent-soft)';
                        border = 'var(--accent)';
                        text = 'var(--ink)';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                          className="w-full text-start px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors border flex items-center justify-between"
                          style={{
                            backgroundColor: bg,
                            borderColor: border,
                            color: text,
                          }}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isCorrect && <Check size={16} className="text-emerald-700" />}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div
                      className="p-3.5 rounded-2xl text-xs leading-relaxed border"
                      style={{
                        backgroundColor: 'var(--raised)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--ink)',
                      }}
                    >
                      <strong className="block mb-0.5">{ui.explanationLabel}</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Quiz Submit Bar */}
            {!quizSubmitted ? (
              <button
                className="btn-primary w-full sm:w-auto"
                disabled={quizAnswers.length < currentLesson.quiz.length}
                onClick={handleCompleteQuiz}
              >
                <span>{ui.checkAnswersBtn}</span>
                <CheckCircle2 size={16} />
              </button>
            ) : (
              <div
                className="card text-center py-6 px-4 border"
                style={{
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--raised)',
                }}
              >
                <div className="w-12 h-12 icon-badge-orange mx-auto mb-2.5">
                  <RealisticTrophyIcon size={26} />
                </div>
                <h4 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
                  {ui.quizDoneTitle}
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  {currentLesson.quiz.every((q, idx) => quizAnswers[idx] === q.correct)
                    ? ui.quizPerfectDesc
                    : ui.quizGoodDesc}
                </p>
                <button className="btn-secondary text-xs" onClick={() => setSelectedId(null)}>
                  {ui.backToAllBtn}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // VIEW 2: LESSON LIST OVERVIEW
  return (
    <div className="fade-in space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="tag mb-2">{t('learn.tag')}</div>
          <h1 className="page-title">{t('learn.title')}</h1>
          <p className="page-subtitle">
            {t('learn.subtitle')}
          </p>
        </div>

        <div className="card py-2.5 px-4 self-start sm:self-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm tabular-nums"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {completedCount}/{lessons.length}
          </div>
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
              {ui.progressTitle}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
              {progressPct}% {ui.completedWord}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="card p-4">
        <div className="flex items-center justify-between text-xs font-bold mb-2" style={{ color: 'var(--ink)' }}>
          <span>{ui.learningProgressTitle}</span>
          <span>
            {completedCount} {ui.ofWord} {lessons.length} {ui.completedWord}
          </span>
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

      {/* Lesson Cards Grid */}
      <div className="space-y-3">
        {lessons.map((lesson, idx) => {
          const isDone = isCompleted(lesson.id);
          const passed = isQuizPassed(lesson.id);

          return (
            <div
              key={lesson.id}
              onClick={() => handleOpenLesson(lesson.id)}
              className="card card-hover cursor-pointer p-4 sm:p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Index / Status Icon */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm"
                  style={{
                    backgroundColor: isDone ? 'var(--accent-soft)' : 'var(--raised)',
                    color: isDone ? 'var(--accent)' : 'var(--ink-secondary)',
                    border: isDone ? '1px solid var(--accent)' : '1px solid var(--border-hairline)',
                  }}
                >
                  {isDone ? <Check size={18} strokeWidth={2.5} /> : idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="tag text-[10px]">{lesson.tag}</span>
                    <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>· {lesson.readTime}</span>
                    {passed && (
                      <span className="tag tag-accent text-[10px]">
                        {ui.passedBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--ink)' }}>
                    {lesson.title}
                  </h3>

                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    {lesson.summary}
                  </p>
                </div>
              </div>

              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--raised)', color: 'var(--ink)' }}
              >
                <ChevronRight size={17} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
