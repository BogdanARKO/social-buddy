import { useState } from 'react';
import { ChevronRight, ChevronLeft, AlertCircle, RotateCcw, Lightbulb } from 'lucide-react';
import { RealisticSelfCheckIcon, RealisticTrophyIcon } from '../components/RealisticIcons';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PolarRadiusAxis
} from 'recharts';

import { AppState } from '../types';
import { saveSelfCheckResult, saveState } from '../storage';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

interface SelfCheckProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function SelfCheck({ state, setState }: SelfCheckProps) {
  const { lang, t } = useI18n();
  const loc = CORE_LOCALES[lang].selfcheck;
  const questions = loc.questions;
  const options = loc.options;
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>(() => {
    return state.lastSelfCheckResult ? 'result' : 'intro';
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => {
    return state.lastSelfCheckResult ? state.lastSelfCheckResult.answers : Array(questions.length).fill(-1);
  });
  const [selectedScore, setSelectedScore] = useState<number | null>(null);

  const handleStart = () => {
    setStep('quiz');
    setCurrentIndex(0);
    setAnswers(Array(questions.length).fill(-1));
    setSelectedScore(null);
  };

  const handleSelectOption = (score: number) => {
    setSelectedScore(score);
  };

  const handleNext = () => {
    if (selectedScore === null) return;

    const newAnswers = [...answers];
    newAnswers[currentIndex] = selectedScore;
    setAnswers(newAnswers);
    setSelectedScore(null);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      const score = newAnswers.filter((a) => a >= 0).reduce((sum, val) => sum + val, 0);
      const updated = saveSelfCheckResult(state, score, newAnswers);
      saveState(updated);
      setState(updated);
      setStep('result');
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setSelectedScore(answers[currentIndex - 1] >= 0 ? answers[currentIndex - 1] : null);
    }
  };

  const totalScore = answers.filter((a) => a >= 0).reduce((sum, val) => sum + val, 0);
  const maxPossible = questions.length * 4; // 40
  const evalMap = totalScore <= 13 ? loc.evalLow : totalScore <= 26 ? loc.evalMid : loc.evalHigh;
  const evalColors =
    totalScore <= 13
      ? { borderColor: 'var(--accent)', badgeBg: 'var(--accent-soft)', badgeColor: 'var(--accent)' }
      : totalScore <= 26
        ? { borderColor: 'var(--warn)', badgeBg: 'var(--warn-soft)', badgeColor: 'var(--warn)' }
        : { borderColor: '#d35400', badgeBg: 'rgba(211, 84, 0, 0.12)', badgeColor: '#d35400' };
  const evaluation = {
    ...evalMap,
    ...evalColors,
  };

  // Group into Radar categories
  const dimensionMap: Record<string, { sum: number; count: number }> = {};
  questions.forEach((q, idx) => {
    if (!dimensionMap[q.dimension]) {
      dimensionMap[q.dimension] = { sum: 0, count: 0 };
    }
    if (answers[idx] >= 0) {
      dimensionMap[q.dimension].sum += answers[idx];
      dimensionMap[q.dimension].count += 1;
    }
  });

  const radarData = Object.entries(dimensionMap).map(([dimension, val]) => {
    const avgScore = val.count > 0 ? (val.sum / val.count / 4) * 10 : 0;
    return {
      dimension,
      score: parseFloat(avgScore.toFixed(1)),
      fullMark: 10,
    };
  });

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  // VIEW 1: INTRO
  if (step === 'intro') {
    return (
      <div className="fade-in space-y-6 pb-8">
        <div>
          <div className="tag mb-2">{t('selfcheck.tag')}</div>
          <h1 className="page-title">{t('selfcheck.title')}</h1>
          <p className="page-subtitle">
            {t('selfcheck.subtitle')}
          </p>
        </div>

        <div className="card space-y-6">
          {/* Scientific Disclaimer Badge */}
          <div
            className="rounded-2xl p-4 flex items-start gap-3 border text-xs sm:text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--raised)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink)',
            }}
          >
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <div>
              <strong className="block mb-0.5">{loc.disclaimerTitle}</strong>
              {loc.disclaimerBody}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border bg-slate-50/50" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center gap-2.5 font-bold text-sm mb-1" style={{ color: 'var(--ink)' }}>
                <div className="w-8 h-8 icon-badge flex-shrink-0">
                  <RealisticSelfCheckIcon size={20} />
                </div>
                <span>{loc.cardQuestions}</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {loc.cardNeutral}
              </p>
            </div>

            <div className="p-4 rounded-2xl border bg-slate-50/50" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center gap-2.5 font-bold text-sm mb-1" style={{ color: 'var(--ink)' }}>
                <div className="w-8 h-8 icon-badge-orange flex-shrink-0">
                  <RealisticTrophyIcon size={20} />
                </div>
                <span>{loc.cardEval}</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {loc.radarSub}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button className="btn-primary w-full sm:w-auto" onClick={handleStart}>
              <span>{loc.startBtn}</span>
              <ChevronRight size={17} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: QUIZ IN PROGRESS
  if (step === 'quiz') {
    const currentQ = questions[currentIndex];

    return (
      <div className="fade-in space-y-6 pb-8">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="tag">
              {loc.questionOf} {currentIndex + 1} / {questions.length}
            </div>
            <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
              {progressPercent}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--raised)' }}>
            <div
              className="flow-meter h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>

        <div className="card space-y-5">
          <div className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--ink)' }}>
            {loc.dimensionLabel} {currentQ.dimension}
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug" style={{ color: 'var(--ink)' }}>
            {currentQ.text}
          </h2>

          {/* Option Buttons */}
          <div className="space-y-2.5 pt-2">
            {options.map((opt, optIdx) => {
              const isSelected = selectedScore === opt.score;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleSelectOption(opt.score)}
                  className="w-full text-start px-4 py-3.5 rounded-xl text-sm font-semibold transition-colors border flex items-center justify-between"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-hairline)',
                    color: 'var(--ink)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'var(--raised)',
                        color: isSelected ? '#fafbfd' : 'var(--ink)',
                      }}
                    >
                      {['A', 'B', 'C', 'D', 'E'][optIdx]}
                    </span>
                    <span>{opt.label}</span>
                  </div>

                  <div
                    className="w-4 h-4 rounded-full border-2 transition-colors flex items-center justify-center"
                    style={{
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border-strong)',
                      backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                    }}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#fafbfd' }} />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <button
              className="btn-secondary text-xs"
              onClick={handleBack}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={16} className="rtl:rotate-180" /> {CORE_LOCALES[lang].modals.back}
            </button>

            <button
              className="btn-primary text-xs"
              onClick={handleNext}
              disabled={selectedScore === null}
            >
              <span>{currentIndex === questions.length - 1 ? loc.finishBtn : t('selfcheck.next')}</span>
              <ChevronRight size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 3: RESULTS & RADAR
  return (
    <div className="fade-in space-y-6 pb-8">
      <div>
        <div className="tag mb-2">{loc.resultTag}</div>
        <h1 className="page-title">{loc.resultTitle}</h1>
        <p className="page-subtitle">
          {loc.resultSub}
        </p>
      </div>

      {/* Main Score Hero Card */}
      <div
        className="card text-center py-8 px-6 border"
        style={{
          borderColor: evaluation.borderColor,
          background: 'var(--surface)',
        }}
      >
        <span
          className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3"
          style={{
            backgroundColor: evaluation.badgeBg,
            color: evaluation.badgeColor,
          }}
        >
          {evaluation.level}
        </span>

        <div className="font-extrabold text-5xl sm:text-6xl my-1" style={{ color: 'var(--ink)' }}>
          {totalScore}
          <span className="text-xl sm:text-2xl font-medium text-slate-400"> / {maxPossible}</span>
        </div>

        <h3 className="text-lg font-bold mt-2" style={{ color: 'var(--ink)' }}>
          {evaluation.headline}
        </h3>

        <p className="max-w-xl mx-auto text-sm leading-relaxed mt-2" style={{ color: 'var(--ink-secondary)' }}>
          {evaluation.description}
        </p>
      </div>

      {/* Radar Chart Card */}
      <div className="card">
        <div className="mb-4">
          <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
            {loc.radarTitle}
          </h3>
          <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
            {loc.radarSub}
          </p>
        </div>

        <div className="w-full" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="var(--border-hairline)" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fontSize: 11, fill: 'var(--ink)', fontWeight: 600 }}
              />
              <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                animationDuration={950}
                animationEasing="ease-out"
                name="Score"
                dataKey="score"
                stroke="var(--accent)"
                fill="var(--accent)"
                fillOpacity={0.22}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="text-center text-[11px] mt-2" style={{ color: 'var(--ink-muted)' }}>
          {loc.radarFootnote}
        </div>
      </div>

      {/* Recommendations Card */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={18} style={{ color: 'var(--accent)' }} />
          <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
            {loc.recTitle}
          </h3>
        </div>

        <div className="space-y-3">
          {evaluation.recommendations.map((rec, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3.5 rounded-2xl border bg-slate-50/50"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div
                className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--ink)' }}
              >
                {i + 1}
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: 'var(--ink)' }}>
                {rec}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Retake Button */}
      <div className="pt-2">
        <button className="btn-secondary" onClick={handleStart}>
          <RotateCcw size={15} /> {loc.retakeBtn}
        </button>
      </div>
    </div>
  );
}
