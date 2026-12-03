import { useState } from 'react';
import { Compass, Shield, Layers, Eye, EyeOff, User } from 'lucide-react';
import creatorPhoto from '../assets/421becea-c0b9-4077-91f4-8c93e74ff752.jpg';
import { useI18n } from '../i18n';

interface AboutProps {
  onOpenPrivacy?: () => void;
}

function RevealPortrait() {
  const { t } = useI18n();
  const [revealed, setRevealed] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setRevealed((r) => !r)}
      className="md:col-span-5 relative min-h-[300px] sm:min-h-[360px] overflow-hidden select-none text-start group cursor-pointer block w-full"
      style={{ backgroundColor: '#121721' }}
      aria-label={revealed ? t('about.photoHide') : t('about.photoReveal')}
    >
      {!imgError ? (
        <img
          src={creatorPhoto}
          alt={t('about.photoAlt')}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top transition-[transform,opacity] duration-200"
          style={{
            opacity: revealed ? 1 : 0,
            transform: revealed ? 'scale(1)' : 'scale(1.02)',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      ) : (
        <div
          className="w-full h-full min-h-[300px] sm:min-h-[360px] flex flex-col items-center justify-center gap-2 transition-opacity duration-200"
          style={{ opacity: revealed ? 1 : 0, color: '#c5cedb' }}
        >
          <User size={28} strokeWidth={1.5} />
          <span className="text-xs font-medium">{t('about.photoUnavailable')}</span>
        </div>
      )}

      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 transition-opacity duration-200"
        style={{
          backgroundColor: '#121721',
          opacity: revealed ? 0 : 1,
          pointerEvents: revealed ? 'none' : 'auto',
        }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(250, 251, 253, 0.1)', color: '#edf1f7' }}
        >
          <Eye size={18} strokeWidth={1.5} />
        </div>
        <span className="text-xs font-medium" style={{ color: '#c5cedb' }}>
          {t('about.photoReveal')}
        </span>
      </div>

      {revealed && (
        <span
          className="absolute top-3 end-3 text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5"
          style={{
            backgroundColor: '#121721',
            color: '#edf1f7',
            border: '1px solid rgba(237, 241, 247, 0.18)',
          }}
        >
          <EyeOff size={12} /> {t('about.photoHide')}
        </span>
      )}

      <div
        className="absolute bottom-0 inset-x-0 px-4 py-3 pointer-events-none"
        style={{ backgroundColor: 'rgba(18, 23, 33, 0.86)' }}
      >
        <div className="text-[11px] font-medium" style={{ color: '#c5cedb' }}>
          Creator & Developer
        </div>
        <div className="font-semibold text-base tracking-tight" style={{ color: '#fafbfd' }}>
          Oleh Kivshar
        </div>
      </div>
    </button>
  );
}

export default function About({ onOpenPrivacy }: AboutProps) {
  const { t } = useI18n();
  return (
    <div className="fade-in space-y-6 pb-8">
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

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <span className="tag">Projektarbeit · Klasse 10</span>

              <h2 className="text-xl sm:text-2xl font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                Entwickelt von Oleh Kivshar
              </h2>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                Social Buddy entstand im Rahmen der Projektarbeit zum Thema{' '}
                <strong style={{ color: 'var(--ink)' }}>„Einfluss sozialer Medien auf Jugendliche“</strong>.
                Im Schulalltag zeigt sich oft, dass pauschale Verbote wenig bewirken. Jugendliche brauchen
                ein sachliches Werkzeug, mit dem sie ihre eigenen Gewohnheiten selbst beobachten und
                einordnen können.
              </p>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                Die Web-App verbindet tägliches Bildschirmzeit- und Stimmungs-Tracking mit einem
                10-teiligen Selbstcheck, Lektionen über Dopamin und Algorithmen sowie praktischen
                Übungen wie dem Fokus-Timer und der 4-7-8-Atemtechnik.
              </p>

              <blockquote
                className="p-3.5 rounded-lg text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--raised)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                „Schon ein paar bewusste Minuten am Tag verändern, wie wir unser Smartphone nutzen
                und wie viel echte Zeit für uns bleibt.“
              </blockquote>
            </div>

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

      {/* Asymmetric Principles + Privacy Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6 card flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="w-9 h-9 icon-badge">
              <Compass size={16} strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
              Sachliche Auswertung statt Verbot
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Neutrale Darstellung deiner Gewohnheiten ohne moralischen Zeigefinger. Du definierst
              dein eigenes Tagesziel und behältst die Kontrolle über jeden Eintrag.
            </p>
          </div>
          {onOpenPrivacy && (
            <div>
              <button type="button" onClick={onOpenPrivacy} className="btn-secondary">
                Datenschutz & Datenspeicherung ansehen
              </button>
            </div>
          )}
        </div>

        <div className="md:col-span-6 space-y-4">
          <div className="card flex items-start gap-3.5">
            <div className="w-9 h-9 icon-badge shrink-0 mt-0.5">
              <Layers size={16} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Ruhige Gestaltung
              </h3>
              <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Keine blinkenden Ablenkungen, klare Kontraste im Tag- und Nachtmodus und reduzierte
                Bewegungen für konzentriertes Arbeiten.
              </p>
            </div>
          </div>

          <div className="card flex items-start gap-3.5">
            <div className="w-9 h-9 icon-badge-orange shrink-0 mt-0.5">
              <Shield size={16} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Kontogebundene Speicherung
              </h3>
              <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Einträge werden erst nach der Anmeldung getrennt pro Konto gespeichert und nicht an
                Werbenetzwerke weitergegeben.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
