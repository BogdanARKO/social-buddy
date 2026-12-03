import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Wind, Timer, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n';

interface FocusTimerProps {
  sessionsCompleted: number;
  onSessionComplete: () => void;
}

const PRESETS = [
  { id: 'pause', label: '5 Min Pause', minutes: 5, subtitle: 'Kurzer Scroll-Reset' },
  { id: 'focus', label: '15 Min Fokus', minutes: 15, subtitle: 'Hausaufgaben ohne Handy' },
  { id: 'deep', label: '25 Min Deep Work', minutes: 25, subtitle: 'Pomodoro-Lernblock' },
];

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const BREATH_PHASES: Array<{ phase: BreathPhase; label: string; seconds: number; hint: string }> = [
  { phase: 'inhale', label: 'Einatmen', seconds: 4, hint: 'Ruhig durch die Nase' },
  { phase: 'hold', label: 'Halten', seconds: 7, hint: 'Schultern locker lassen' },
  { phase: 'exhale', label: 'Ausatmen', seconds: 8, hint: 'Langsam durch den Mund' },
];

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export default function FocusTimer({ sessionsCompleted, onSessionComplete }: FocusTimerProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'timer' | 'breath'>('timer');
  const [selectedMinutes, setSelectedMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [justFinished, setJustFinished] = useState(false);

  // Breathing state
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhaseIndex, setBreathPhaseIndex] = useState(0);
  const [breathSecondLeft, setBreathSecondLeft] = useState(BREATH_PHASES[0].seconds);
  const [breathCycles, setBreathCycles] = useState(0);

  const completedRef = useRef(onSessionComplete);
  useEffect(() => {
    completedRef.current = onSessionComplete;
  }, [onSessionComplete]);

  // Countdown timer effect
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setJustFinished(true);
          if (soundEnabled) playGentleChime();
          completedRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, soundEnabled]);

  // 4-7-8 Breathing effect
  useEffect(() => {
    if (!breathRunning) return;
    const id = window.setInterval(() => {
      setBreathSecondLeft((prev) => {
        if (prev <= 1) {
          setBreathPhaseIndex((idx) => {
            const nextIdx = (idx + 1) % BREATH_PHASES.length;
            if (nextIdx === 0) {
              setBreathCycles((c) => c + 1);
            }
            setBreathSecondLeft(BREATH_PHASES[nextIdx].seconds);
            return nextIdx;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathRunning]);

  const handleSelectPreset = (minutes: number) => {
    setRunning(false);
    setJustFinished(false);
    setSelectedMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setJustFinished(false);
    setSecondsLeft(selectedMinutes * 60);
  };

  const totalSeconds = selectedMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const currentBreath = BREATH_PHASES[breathPhaseIndex];
  const breathScale =
    !breathRunning
      ? 1
      : currentBreath.phase === 'inhale'
        ? 1.22
        : currentBreath.phase === 'hold'
          ? 1.22
          : 0.88;

  return (
    <div className="card">
      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="tag">{t('timer.tag')}</span>
            <span className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {sessionsCompleted} Sessions
            </span>
          </div>
          <h2 className="text-base font-medium mt-2" style={{ color: 'var(--ink)' }}>
            {mode === 'timer' ? t('timer.focusTitle') : t('timer.breathTitle')}
          </h2>
        </div>

        <div
          className="inline-flex rounded-lg p-1 border"
          style={{ backgroundColor: 'var(--raised)', borderColor: 'var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={() => setMode('timer')}
            className="px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150"
            style={{
              backgroundColor: mode === 'timer' ? 'var(--surface)' : 'transparent',
              color: mode === 'timer' ? 'var(--ink)' : 'var(--ink-secondary)',
            }}
          >
            <Timer size={14} strokeWidth={1.5} /> {t('timer.focusTab')}
          </button>
          <button
            type="button"
            onClick={() => setMode('breath')}
            className="px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150"
            style={{
              backgroundColor: mode === 'breath' ? 'var(--surface)' : 'transparent',
              color: mode === 'breath' ? 'var(--ink)' : 'var(--ink-secondary)',
            }}
          >
            <Wind size={14} strokeWidth={1.5} /> {t('timer.breathTab')}
          </button>
        </div>
      </div>

      {mode === 'timer' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Circular Timer */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--raised)"
                  strokeWidth="8"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 220ms linear' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-medium tabular-nums" style={{ color: 'var(--ink)' }}>
                  {mm}:{ss}
                </span>
                <span className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {running ? 'Handy weglegen' : justFinished ? 'Abgeschlossen' : 'Bereit'}
                </span>
              </div>
            </div>
          </div>

          {/* Controls & Presets */}
          <div className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((p) => {
                const active = selectedMinutes === p.minutes;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p.minutes)}
                    className="p-2.5 rounded-lg border text-start transition-colors duration-150"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface)',
                      borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                    }}
                  >
                    <div className="text-xs font-medium" style={{ color: 'var(--ink)' }}>
                      {p.label}
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {p.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {justFinished && (
              <div
                className="rounded-lg px-3.5 py-2 text-xs font-medium flex items-center gap-2 border"
                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border-strong)', color: 'var(--accent)' }}
              >
                <CheckCircle2 size={14} strokeWidth={1.5} /> Bewusste Auszeit abgeschlossen.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(selectedMinutes * 60);
                    setJustFinished(false);
                  }
                  setRunning((r) => !r);
                }}
              >
                {running ? <Pause size={15} strokeWidth={1.5} /> : <Play size={15} strokeWidth={1.5} />}
                <span>{running ? t('timer.pause') : t('timer.start')}</span>
              </button>

              <button type="button" className="btn-secondary" onClick={handleResetTimer}>
                <RotateCcw size={14} strokeWidth={1.5} /> {t('timer.reset')}
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="btn-secondary px-2.5"
                title={soundEnabled ? 'Signalton aktiv' : 'Signalton stumm'}
                aria-label="Signalton umschalten"
              >
                {soundEnabled ? <Volume2 size={15} strokeWidth={1.5} /> : <VolumeX size={15} strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Animated Breathing Circle */}
          <div className="md:col-span-5 flex flex-col items-center justify-center py-4">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <div
                className="w-28 h-28 rounded-full flex flex-col items-center justify-center text-white"
                style={{
                  backgroundColor: 'var(--accent)',
                  transform: `scale(${breathScale})`,
                  transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <span className="text-2xl font-medium tabular-nums">
                  {breathRunning ? `${breathSecondLeft}s` : '4·7·8'}
                </span>
                <span className="text-[11px] opacity-85">
                  {breathRunning ? currentBreath.label : 'Bereit'}
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-4">
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {breathRunning
                ? `${currentBreath.label}: ${currentBreath.hint} (Zyklus ${breathCycles + 1})`
                : 'Ideal bei innerer Unruhe nach dem Weglegen des Handys: 4 Sekunden einatmen, 7 Sekunden halten, 8 Sekunden ruhig ausatmen.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!breathRunning) {
                    setBreathPhaseIndex(0);
                    setBreathSecondLeft(BREATH_PHASES[0].seconds);
                  }
                  setBreathRunning((r) => !r);
                }}
              >
                {breathRunning ? <Pause size={15} strokeWidth={1.5} /> : <Play size={15} strokeWidth={1.5} />}
                <span>{breathRunning ? 'Atemübung stoppen' : 'Atemübung starten'}</span>
              </button>

              {breathCycles > 0 && (
                <span className="tag tabular-nums">
                  {breathCycles} {breathCycles === 1 ? 'Zyklus' : 'Zyklen'} geschafft
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
