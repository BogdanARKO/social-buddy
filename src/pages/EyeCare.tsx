import { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, Play, RotateCcw, Check, Pause } from 'lucide-react';
import { AppState } from '../types';
import { saveState } from '../storage';
import { useI18n } from '../i18n';

interface EyeCareProps {
  state: AppState;
  setState: (s: AppState) => void;
}

type EyeGameId = 'infinity' | 'corners' | 'blink';

const GAMES: Array<{
  id: EyeGameId;
  title: string;
  tabLabel: string;
  description: string;
  hitLabel: string;
}> = [
  {
    id: 'infinity',
    title: 'Sanfte Augen-Verfolgung',
    tabLabel: 'Achter-Bahn',
    description:
      'Folge dem Punkt ruhig mit den Augen auf der Achter-Bahn. Drücke Leertaste oder klicke, wenn er durch die Mitte gleitet.',
    hitLabel: '+10 Fokus',
  },
  {
    id: 'corners',
    title: 'Blick-Ecken (Weitwinkel)',
    tabLabel: 'Blick-Ecken',
    description:
      'Der Punkt wandert nacheinander in alle vier Ecken und lockert starren Bildschirmblick. Klicke oder drücke Leertaste, wenn er im Zielring ankommt.',
    hitLabel: '+10 Weitblick',
  },
  {
    id: 'blink',
    title: 'Blinzel-Rhythmus',
    tabLabel: 'Blinzel-Takt',
    description:
      'Der Kreis atmet ruhig ein und aus. Wenn er seine volle Größe im grünen Ring erreicht, blinzle bewusst und drücke Leertaste oder klicke.',
    hitLabel: '+10 Blinzeln',
  },
];

const CORNER_WAYPOINTS = [
  { x: 0.16, y: 0.22 },
  { x: 0.84, y: 0.22 },
  { x: 0.16, y: 0.78 },
  { x: 0.84, y: 0.78 },
  { x: 0.5, y: 0.5 },
];

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [440, 554.37, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + idx * 0.12;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  } catch {
    // Ignore audio errors
  }
}

export default function EyeCare({ state, setState }: EyeCareProps) {
  const { t } = useI18n();
  const [activeGame, setActiveGame] = useState<EyeGameId>('infinity');
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [hitFeedback, setHitFeedback] = useState<'hit' | 'miss' | null>(null);
  const [done, setDone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inTargetRef = useRef(false);
  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const currentGame = GAMES.find((g) => g.id === activeGame) ?? GAMES[0];
  const completedCount = state.eyeBreaksCompleted ?? 0;

  const incrementCompleted = useCallback(() => {
    const nextState: AppState = {
      ...state,
      eyeBreaksCompleted: (state.eyeBreaksCompleted ?? 0) + 1,
    };
    saveState(nextState);
    setState(nextState);
  }, [state, setState]);

  const resetGame = useCallback(() => {
    setRunning(false);
    startTimeRef.current = 0;
    setTimeLeft(30);
    setScore(0);
    setDone(false);
    setHitFeedback(null);
  }, []);

  const handleSelectGame = (id: EyeGameId) => {
    setActiveGame(id);
    setRunning(false);
    startTimeRef.current = 0;
    setTimeLeft(30);
    setScore(0);
    setDone(false);
    setHitFeedback(null);
  };

  // 30s countdown
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDone(true);
          playSoftChime();
          incrementCompleted();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, incrementCompleted]);

  // 60fps Canvas Loop for all 3 games
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderFrame = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = running ? (timestamp - startTimeRef.current) / 1000 : 0;

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      const cw = rect.width;
      const ch = rect.height;

      const isDark = document.documentElement.classList.contains('dark');
      const accent = isDark ? '#3fb37b' : '#1a6b48';
      const accentHalo = isDark ? 'rgba(63, 179, 123, 0.2)' : 'rgba(26, 107, 72, 0.14)';
      const guideColor = isDark ? 'rgba(240, 242, 241, 0.07)' : 'rgba(22, 26, 23, 0.08)';
      const ringColor = isDark ? 'rgba(63, 179, 123, 0.4)' : 'rgba(26, 107, 72, 0.32)';

      ctx.fillStyle = isDark ? '#121513' : '#f2f0e9';
      ctx.fillRect(0, 0, cw, ch);

      if (activeGame === 'infinity') {
        // Infinity guide path
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const t = (i / 120) * Math.PI * 2;
          const px = cw / 2 + Math.sin(t) * (cw * 0.36);
          const py = ch / 2 + Math.sin(2 * t) * (ch * 0.24);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = guideColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Center target ring
        const cx = cw / 2;
        const cy = ch / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const t = elapsed * 0.85;
        const ox = cw / 2 + Math.sin(t) * (cw * 0.36);
        const oy = ch / 2 + Math.sin(2 * t) * (ch * 0.24);
        const inCenter = Math.hypot(ox - cx, oy - cy) < 28;
        inTargetRef.current = inCenter;

        ctx.beginPath();
        ctx.arc(ox, oy, inCenter ? 22 : 18, 0, Math.PI * 2);
        ctx.fillStyle = accentHalo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ox, oy, 10, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      } else if (activeGame === 'corners') {
        // Draw subtle corner anchor rings
        CORNER_WAYPOINTS.forEach((wp) => {
          ctx.beginPath();
          ctx.arc(wp.x * cw, wp.y * ch, 20, 0, Math.PI * 2);
          ctx.strokeStyle = guideColor;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });

        // Smoothly move between waypoints every 2.5s
        const segDuration = 2.5;
        const totalIdx = Math.floor(elapsed / segDuration);
        const segProgress = (elapsed % segDuration) / segDuration;
        const fromWp = CORNER_WAYPOINTS[totalIdx % CORNER_WAYPOINTS.length];
        const toWp = CORNER_WAYPOINTS[(totalIdx + 1) % CORNER_WAYPOINTS.length];

        // Ease-in-out cubic
        const ease =
          segProgress < 0.5
            ? 4 * segProgress * segProgress * segProgress
            : 1 - Math.pow(-2 * segProgress + 2, 3) / 2;

        const ox = (fromWp.x + (toWp.x - fromWp.x) * ease) * cw;
        const oy = (fromWp.y + (toWp.y - fromWp.y) * ease) * ch;

        // Highlight destination ring
        const tx = toWp.x * cw;
        const ty = toWp.y * ch;
        const inCorner = Math.hypot(ox - tx, oy - ty) < 26;
        inTargetRef.current = inCorner;

        ctx.beginPath();
        ctx.arc(tx, ty, 22, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(ox, oy, inCorner ? 22 : 17, 0, Math.PI * 2);
        ctx.fillStyle = accentHalo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ox, oy, 10, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      } else {
        // Blink rhythm: orb glides horizontally while pulsing size smoothly (cycle = 3.2s)
        const cycle = (elapsed % 3.2) / 3.2;
        const wave = (1 - Math.cos(cycle * Math.PI * 2)) / 2; // 0 -> 1 -> 0
        const ox = cw / 2 + Math.sin(elapsed * 0.55) * (cw * 0.25);
        const oy = ch / 2;

        const minR = 14;
        const maxR = 46;
        const currentR = minR + wave * (maxR - minR);
        const inPeak = wave > 0.82;
        inTargetRef.current = inPeak;

        // Outer target ring at maxR
        ctx.beginPath();
        ctx.arc(ox, oy, maxR, 0, Math.PI * 2);
        ctx.strokeStyle = inPeak ? accent : ringColor;
        ctx.lineWidth = inPeak ? 2 : 1.5;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Breathing circle
        ctx.beginPath();
        ctx.arc(ox, oy, currentR, 0, Math.PI * 2);
        ctx.fillStyle = accentHalo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ox, oy, Math.max(8, currentR * 0.42), 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      }

      ctx.restore();

      if (running) {
        animRef.current = requestAnimationFrame(renderFrame);
      }
    };

    animRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [running, activeGame]);

  const handleAction = useCallback(() => {
    if (!running) return;
    if (inTargetRef.current) {
      setScore((s) => s + 10);
      setHitFeedback('hit');
    } else {
      setHitFeedback('miss');
    }
    window.setTimeout(() => setHitFeedback(null), 450);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [running, handleAction]);

  const startCurrentGame = () => {
    startTimeRef.current = 0;
    setTimeLeft(30);
    setScore(0);
    setDone(false);
    setRunning(true);
  };

  return (
    <div className="fade-in space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="page-title">{t('eyecare.title')}</h1>
          <p className="page-subtitle">
            {t('eyecare.subtitle')}
          </p>
        </div>

        <div className="tag tabular-nums self-start sm:self-auto">
          <Eye size={14} strokeWidth={1.5} />
          <span>{completedCount} Augenpausen absolviert</span>
        </div>
      </div>

      {/* 3-Game Switcher */}
      <div
        className="inline-flex flex-wrap rounded-lg p-1 border gap-1"
        style={{ backgroundColor: 'var(--raised)', borderColor: 'var(--border-hairline)' }}
      >
        {GAMES.map((g) => {
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => handleSelectGame(g.id)}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--surface)' : 'transparent',
                color: isActive ? 'var(--ink)' : 'var(--ink-secondary)',
              }}
            >
              {g.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Active Game Card */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
              {currentGame.title}
            </h2>
            <p className="text-xs mt-0.5 max-w-2xl" style={{ color: 'var(--ink-secondary)' }}>
              {currentGame.description}
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium tabular-nums">
            <span style={{ color: 'var(--ink-secondary)' }}>
              Zeit: <strong style={{ color: 'var(--ink)' }}>{timeLeft}s</strong>
            </span>
            <span style={{ color: 'var(--ink-secondary)' }}>
              Punkte: <strong style={{ color: 'var(--accent)' }}>{score}</strong>
            </span>
          </div>
        </div>

        {/* Interactive Canvas */}
        <div
          onClick={handleAction}
          className="relative w-full rounded-xl overflow-hidden border cursor-pointer select-none"
          style={{ height: 320, borderColor: 'var(--border-hairline)' }}
        >
          <canvas ref={canvasRef} className="w-full h-full block" />

          {hitFeedback && (
            <div
              className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-medium fade-in"
              style={{
                backgroundColor: hitFeedback === 'hit' ? 'var(--accent-soft)' : 'var(--warn-soft)',
                color: hitFeedback === 'hit' ? 'var(--accent)' : 'var(--warn)',
              }}
            >
              {hitFeedback === 'hit' ? currentGame.hitLabel : 'Fast'}
            </div>
          )}
        </div>

        {done && (
          <div
            className="rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <Check size={15} strokeWidth={1.75} />
            <span>30 Sekunden Augen-Entspannung abgeschlossen ({score} Punkte).</span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (running) {
                setRunning(false);
              } else if (timeLeft === 0 || done) {
                startCurrentGame();
              } else {
                setRunning(true);
              }
            }}
          >
            {running ? <Pause size={15} strokeWidth={1.5} /> : <Play size={15} strokeWidth={1.5} />}
            <span>{running ? 'Pausieren' : done ? 'Nochmal spielen' : 'Übung starten'}</span>
          </button>

          <button type="button" className="btn-secondary" onClick={resetGame}>
            <RotateCcw size={14} strokeWidth={1.5} /> Zurücksetzen
          </button>
        </div>
      </div>
    </div>
  );
}
