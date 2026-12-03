import { useState } from 'react';
import { ChevronRight, ChevronLeft, AlertCircle, RotateCcw, Sparkles } from 'lucide-react';
import { RealisticSelfCheckIcon, RealisticTrophyIcon } from '../components/RealisticIcons';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PolarRadiusAxis
} from 'recharts';

const QUESTIONS = [
  {
    id: 1,
    text: 'Wie oft überprüfst du dein Smartphone, ohne einen konkreten Anlass oder eine Benachrichtigung zu haben?',
    dimension: 'Impulsivität',
  },
  {
    id: 2,
    text: 'Fällt es dir schwer, dein Handy wegzulegen, wenn du dich eigentlich auf Hausaufgaben oder Lernen konzentrieren möchtest?',
    dimension: 'Fokus',
  },
  {
    id: 3,
    text: 'Nutzt du Social-Media-Apps direkt nach dem Aufwachen noch im Bett?',
    dimension: 'Morgenroutine',
  },
  {
    id: 4,
    text: 'Beeinflusst der Konsum von Social Media deine Stimmung – fühlst du dich danach manchmal unzufriedener oder gestresst?',
    dimension: 'Wohlbefinden',
  },
  {
    id: 5,
    text: 'Vergleichst du dein Aussehen, deine Freizeit oder deine Noten mit Profilen, die du online siehst?',
    dimension: 'Selbstwert',
  },
  {
    id: 6,
    text: 'Bleibst du abends oder nachts länger online als du dir fest vorgenommen hattest?',
    dimension: 'Schlafhygiene',
  },
  {
    id: 7,
    text: 'Nutzt du dein Smartphone noch im Bett, obwohl du bereits müde bist und schlafen möchtest?',
    dimension: 'Schlafhygiene',
  },
  {
    id: 8,
    text: 'Reagierst du auf Push-Benachrichtigungen fast immer sofort, egal was du gerade tust?',
    dimension: 'Ablenkung',
  },
  {
    id: 9,
    text: 'Fühlst du dich unruhig oder angespannt, wenn du für längere Zeit keinen Zugriff auf dein Smartphone hast?',
    dimension: 'FOMO & Bindung',
  },
  {
    id: 10,
    text: 'Öffnest du Social Media oft aus reiner Langeweile, statt bewusst nach etwas Bestimmtem zu suchen?',
    dimension: 'Achtsamkeit',
  },
];

const OPTIONS = [
  { label: 'Nie', score: 0 },
  { label: 'Selten', score: 1 },
  { label: 'Manchmal', score: 2 },
  { label: 'Oft', score: 3 },
  { label: 'Sehr oft', score: 4 },
];

function getResultEvaluation(score: number): {
  level: string;
  badgeBg: string;
  badgeColor: string;
  borderColor: string;
  headline: string;
  description: string;
  recommendations: string[];
} {
  if (score <= 12) {
    return {
      level: 'Sehr bewusste Balance',
      badgeBg: 'var(--accent-soft)',
      badgeColor: 'var(--ink)',
      borderColor: 'var(--accent)',
      headline: 'Hervorragender, selbstbestimmter Umgang',
      description:
        'Deine Antworten zeigen, dass du dein Smartphone überwiegend als gezieltes Werkzeug und Kommunikationsmittel nutzt. Du lässt dich selten von Algorithmen oder FOMO vereinnahmen und behältst die Kontrolle über deinen Alltag.',
      recommendations: [
        'Behalte deine gesunden Routinen (z.B. handyfreie Zeiten) unbedingt bei.',
        'Vertiefe in unserer Lernzone dein Hintergrundwissen über Algorithmen.',
        'Teile deine bewährten Strategien gerne mit Freundinnen und Mitschülern.',
      ],
    };
  }

  if (score <= 24) {
    return {
      level: 'Typische Alltagsnutzung',
      badgeBg: 'var(--warn-soft)',
      badgeColor: 'var(--warn)',
      borderColor: 'rgba(224, 139, 79, 0.35)',
      headline: 'Guter Überblick mit einzelnen Optimierungschancen',
      description:
        'Dein Ergebnis entspricht dem typischen Verhalten vieler Jugendlicher in der 10. Klasse. Viele Gewohnheiten laufen gut, in manchen Situationen (z.B. vor dem Schlafen oder bei Langeweile) zieht dich das Smartphone jedoch unbemerkt in den Autopiloten.',
      recommendations: [
        'Probiere die 5-Minuten-Handypause aus dem Bereich „Hilfe & Übungen“.',
        'Deaktiviere Push-Benachrichtigungen für die zwei Apps, die dich am meisten ablenken.',
        'Schaffe dir abends eine handyfreie Zone ca. 30 Minuten vor dem Schlafen.',
        'Nutze die tägliche Tracking-Funktion in Social Buddy zur Selbstbeobachtung.',
      ],
    };
  }

  return {
    level: 'Erhöhter Reflexionsbedarf',
    badgeBg: 'var(--warn-soft)',
    badgeColor: 'var(--warn)',
    borderColor: 'rgba(224, 139, 79, 0.35)',
    headline: 'Wertvoller Impuls für mehr Achtsamkeit',
    description:
      'Deine Antworten deuten darauf hin, dass Social Media in deinem Alltag momentan viel Raum einnimmt und gelegentlich Energie raubt. Das ist kein persönliches Versagen – die Apps sind genau darauf ausgelegt. Betrachte dieses Ergebnis als Chance, bewusst gegenzusteuern.',
    recommendations: [
      'Beginne mit kleinen Schritten: z.B. kein Smartphone während der Mahlzeiten.',
      'Räume deinen Social-Media-Feed auf: Entfolge allen Accounts, die Druck oder Unbehagen auslösen.',
      'Lade dein Smartphone abends außerhalb deines Schlafzimmers auf.',
      'Besprich deine Erfahrungen offen mit Freunden oder deiner Familie.',
      'Wende dich bei dauerhaftem seelischen Druck vertrauensvoll an Vertrauenslehrer oder Beratungsstellen.',
    ],
  };
}

import { AppState } from '../types';
import { saveSelfCheckResult, saveState } from '../storage';
import { useI18n } from '../i18n';

interface SelfCheckProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function SelfCheck({ state, setState }: SelfCheckProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>(() => {
    return state.lastSelfCheckResult ? 'result' : 'intro';
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => {
    return state.lastSelfCheckResult ? state.lastSelfCheckResult.answers : Array(QUESTIONS.length).fill(-1);
  });
  const [selectedScore, setSelectedScore] = useState<number | null>(null);

  const handleStart = () => {
    setStep('quiz');
    setCurrentIndex(0);
    setAnswers(Array(QUESTIONS.length).fill(-1));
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

    if (currentIndex < QUESTIONS.length - 1) {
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
  const maxPossible = QUESTIONS.length * 4; // 40
  const evaluation = getResultEvaluation(totalScore);

  // Group into Radar categories
  const dimensionMap: Record<string, { sum: number; count: number }> = {};
  QUESTIONS.forEach((q, idx) => {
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

  const progressPercent = Math.round(((currentIndex + 1) / QUESTIONS.length) * 100);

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
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <strong className="block mb-0.5">Wissenschaftliche Einordnung & Vertraulichkeit:</strong>
              Dieser Selbstcheck ist ein pädagogisches Reflexionsinstrument für die Projektarbeit.
              Er dient der persönlichen Selbsterkenntnis und stellt keine medizinische oder
              psychologische Diagnose dar. Alle Eingaben verbleiben lokal auf deinem Gerät.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border bg-slate-50/50" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center gap-2.5 font-bold text-sm mb-1" style={{ color: 'var(--ink)' }}>
                <div className="w-8 h-8 icon-badge flex-shrink-0">
                  <RealisticSelfCheckIcon size={20} />
                </div>
                <span>10 alltagsnahe Fragen</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Zu Schlaf, Konzentration, Impulsen, Vergleichen und Gewohnheiten.
              </p>
            </div>

            <div className="p-4 rounded-2xl border bg-slate-50/50" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center gap-2.5 font-bold text-sm mb-1" style={{ color: 'var(--ink)' }}>
                <div className="w-8 h-8 icon-badge-orange flex-shrink-0">
                  <RealisticTrophyIcon size={20} />
                </div>
                <span>Individuelles Radar-Profil</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Visuelle Auswertung mit klaren, motivierenden Empfehlungen.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button className="btn-primary w-full sm:w-auto" onClick={handleStart}>
              <span>Selbstcheck jetzt starten</span>
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: QUIZ IN PROGRESS
  if (step === 'quiz') {
    const currentQ = QUESTIONS[currentIndex];

    return (
      <div className="fade-in space-y-6 pb-8">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="tag">
              Frage {currentIndex + 1} von {QUESTIONS.length}
            </div>
            <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
              {progressPercent}% abgeschlossen
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-2 rounded-full overflow-hidden bg-slate-200/70">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPercent}%`,
                background: 'linear-gradient(90deg, #91E6AD 0%, #28B85C 100%)',
              }}
            />
          </div>
        </div>

        <div className="card space-y-5">
          <div className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--ink)' }}>
            Bereich: {currentQ.dimension}
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug" style={{ color: 'var(--ink)' }}>
            {currentQ.text}
          </h2>

          {/* Option Buttons */}
          <div className="space-y-2.5 pt-2">
            {OPTIONS.map((opt, optIdx) => {
              const isSelected = selectedScore === opt.score;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleSelectOption(opt.score)}
                  className="w-full text-left px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all border flex items-center justify-between group"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-hairline)',
                    color: isSelected ? 'var(--ink)' : 'var(--ink)',
                    boxShadow: isSelected ? '0 4px 14px rgba(40, 184, 92, 0.15)' : 'none',
                    transform: isSelected ? 'translateX(4px)' : 'none',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'var(--raised)',
                        color: isSelected ? '#ffffff' : 'var(--ink)',
                      }}
                    >
                      {['A', 'B', 'C', 'D', 'E'][optIdx]}
                    </span>
                    <span>{opt.label}</span>
                  </div>

                  <div
                    className="w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center"
                    style={{
                      borderColor: isSelected ? 'var(--accent)' : '#C8E6CF',
                      backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                    }}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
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
              <ChevronLeft size={16} /> Zurück
            </button>

            <button
              className="btn-primary text-xs"
              onClick={handleNext}
              disabled={selectedScore === null}
            >
              <span>{currentIndex === QUESTIONS.length - 1 ? 'Auswertung anzeigen' : 'Weiter'}</span>
              <ChevronRight size={16} />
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
        <div className="tag mb-2">Auswertung</div>
        <h1 className="page-title">Dein persönliches Profil</h1>
        <p className="page-subtitle">
          Ergebnis deines Selbstchecks mit fundierten Hinweisen für den Schulalltag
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
            Dimensionen im Überblick (Radar-Chart)
          </h3>
          <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Höhere Auslenkung bedeutet häufigeres Auftreten in der jeweiligen Kategorie (0–10)
          </p>
        </div>

        <div className="w-full" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#D4EFE0" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fontSize: 11, fill: 'var(--ink)', fontWeight: 600 }}
              />
              <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#28B85C"
                fill="#28B85C"
                fillOpacity={0.25}
                strokeWidth={2.5}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="text-center text-[11px] mt-2" style={{ color: 'var(--ink-muted)' }}>
          Bereiche mit geringer Auslenkung spiegeln bereits hohe Selbstbestimmung wider.
        </div>
      </div>

      {/* Recommendations Card */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={18} style={{ color: 'var(--accent)' }} />
          <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
            Empfehlungen für deinen Schulalltag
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
          <RotateCcw size={15} /> Check wiederholen
        </button>
      </div>
    </div>
  );
}
