import { useState } from 'react';
import { Sparkles, Shield, Layers, Eye, EyeOff } from 'lucide-react';
import olehPhoto from '../assets/oleh-kivshar.jpg';
import { useI18n } from '../i18n';

function RevealPortrait() {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setRevealed((r) => !r)}
      className="md:col-span-5 relative min-h-[300px] sm:min-h-[360px] overflow-hidden select-none text-left group cursor-pointer block w-full"
      style={{ backgroundColor: '#0a0b0a' }}
      aria-label={revealed ? 'Foto verbergen' : 'Foto aufdecken'}
    >
      {/* Full-color portrait */}
      <img
        src={olehPhoto}
        alt="Oleh Kivshar – Entwickler von Social Buddy"
        className="w-full h-full object-cover object-top transition-[transform,opacity] duration-500"
        style={{
          opacity: revealed ? 1 : 0,
          transform: revealed ? 'scale(1)' : 'scale(1.03)',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Full black cover before click */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 transition-opacity duration-300"
        style={{
          backgroundColor: '#0a0b0a',
          opacity: revealed ? 0 : 1,
          pointerEvents: revealed ? 'none' : 'auto',
        }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#eceeed' }}
        >
          <Eye size={18} strokeWidth={1.5} />
        </div>
        <span className="text-xs font-medium" style={{ color: '#a4aba6' }}>
          Klicken zum Aufdecken
        </span>
      </div>

      {/* Subtle bottom vignette */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(10, 11, 10, 0.85) 100%)',
        }}
      />

      {/* Top-right hide indicator when revealed */}
      {revealed && (
        <span
          className="absolute top-3 right-3 text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5 backdrop-blur-xs"
          style={{
            backgroundColor: 'rgba(10, 11, 10, 0.65)',
            color: '#eceeed',
            border: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <EyeOff size={12} /> Verbergen
        </span>
      )}

      {/* Signature */}
      <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
        <div className="text-[11px] font-medium" style={{ color: '#a4aba6' }}>
          Creator & Developer
        </div>
        <div className="text-white font-semibold text-base tracking-tight">
          Oleh Kivshar
        </div>
      </div>
    </button>
  );
}

export default function About() {
  const { t } = useI18n();
  return (
    <div className="fade-in space-y-6 pb-8">
      {/* Page Header */}
      <div>
        <h1 className="page-title">{t('about.title')}</h1>
        <p className="page-subtitle">
          {t('about.subtitle')}
        </p>
      </div>

      {/* Creator Spotlight Card */}
      <div className="card p-0 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <RevealPortrait />

          {/* Editorial Copy */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <span className="tag">Projektarbeit · Klasse 10</span>

              <h2 className="text-xl sm:text-2xl font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                Entwickelt von Oleh Kivshar
              </h2>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                Social Buddy entstand im Rahmen der Projektarbeit zum Thema{' '}
                <strong style={{ color: 'var(--ink)' }}>„Einfluss sozialer Medien auf Jugendliche“</strong>.
                Im Schulalltag zeigt sich oft, dass klassische Verbote oder pauschale Warnungen wenig
                bewirken. Jugendliche brauchen stattdessen ein ehrliches Werkzeug, mit dem sie ihre
                eigenen Gewohnheiten selbst beobachten und verstehen können.
              </p>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                Die Web-App kombiniert tägliches Bildschirmzeit- und Stimmungs-Tracking mit einem
                10-teiligen Selbstcheck, kompakten Lektionen über Dopamin und Algorithmen sowie
                praktischen Übungen wie dem Fokus-Timer und der 4-7-8-Atemtechnik. So entsteht
                Schritt für Schritt ein selbstbestimmter Umgang mit dem Smartphone.
              </p>

              <blockquote
                className="pl-4 py-1 text-xs sm:text-sm border-l-2"
                style={{ borderColor: 'var(--accent)', color: 'var(--ink-secondary)' }}
              >
                „Technik sollte uns gehören — nicht umgekehrt. Schon ein paar bewusste Minuten am
                Tag verändern, wie wir uns fühlen und wie viel echte Zeit uns bleibt.“
              </blockquote>
            </div>

            {/* Tech Pills */}
            <div
              className="pt-4 border-t flex flex-wrap items-center gap-2"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {['React 19', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Groq KI'].map((tech) => (
                <span key={tech} className="tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3 Principles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card space-y-2">
          <div className="w-9 h-9 icon-badge mb-1">
            <Sparkles size={16} strokeWidth={1.5} />
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            Bewusstsein statt Verbot
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Neutrale Auswertung deiner Gewohnheiten ohne erhobenen Zeigefinger — du behältst
            jederzeit die volle Kontrolle über deine Ziele.
          </p>
        </div>

        <div className="card space-y-2">
          <div className="w-9 h-9 icon-badge mb-1">
            <Layers size={16} strokeWidth={1.5} />
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            Ruhige Gestaltung
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Kein endloses Scrollen, keine blinkenden Ablenkungen und ein augenschonender Nachtmodus
            für klare Konzentration.
          </p>
        </div>

        <div className="card space-y-2">
          <div className="w-9 h-9 icon-badge-orange mb-1">
            <Shield size={16} strokeWidth={1.5} />
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            100 % Lokal & Privat
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Deine Einträge, Notizen, Chats und Check-Ergebnisse bleiben sicher direkt im Browser
            gespeichert und werden nicht verkauft.
          </p>
        </div>
      </div>
    </div>
  );
}
