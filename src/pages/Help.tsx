import { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { RealisticClockIcon } from '../components/RealisticIcons';
import FocusTimer from '../components/FocusTimer';
import { AppState } from '../types';
import { saveState } from '../storage';
import { useI18n } from '../i18n';

interface Exercise {
  id: string;
  title: string;
  tag: string;
  tagColor?: string;
  duration: string;
  shortDesc: string;
  description: string;
  steps: string[];
  scientificTip?: string;
}

const EXERCISES: Exercise[] = [
  {
    id: 'handypause',
    title: '5-Minuten-Handypause',
    tag: 'Fokus & Reset',
    duration: '5 min',
    shortDesc: 'Schnelle Unterbrechung des automatischen Scroll-Reflexes.',
    description:
      'Eine kurze, bewusste Bildschirmpause unterbricht den automatischen Reizfluss. Die Rezeptoren im Gehirn beruhigen sich, und du gewinnst die Kontrolle über deinen Aufmerksamkeitsfokus zurück.',
    steps: [
      'Lege dein Smartphone mit dem Display nach unten auf den Tisch oder in die Schultasche.',
      'Stelle dir (falls nötig) einen leisen Wecker auf 5 Minuten.',
      'Richte deinen Blick in die Ferne: Schau aus dem Fenster oder auf einen festen Punkt im Raum.',
      'Atme drei Mal tief in den Bauch ein und langsam wieder aus.',
      'Beobachte, ob nach 2 Minuten der Drang zum Draufschauen nachlässt.',
    ],
    scientificTip:
      'Der Blick in die Ferne entspannt den Ziliarmuskel im Auge und senkt das vegetative Erregungsniveau im Gehirn.',
  },
  {
    id: 'benachrichtigungen',
    title: 'Benachrichtigungs-Diät',
    tag: 'Einstellungen',
    duration: '10 min',
    shortDesc: 'Schalte unnötige Pings ab – gewinne 100 Unterbrechungen täglich zurück.',
    description:
      'Jede Push-Mitteilung löst einen winzigen Stress- und Neugier-Impuls aus. Wenn du die Kontrolle darüber zurückholst, wann du Apps öffnest, reduzierst du mentale Erschöpfung drastisch.',
    steps: [
      'Öffne die Systemeinstellungen deines Smartphones unter „Mitteilungen / Benachrichtigungen“.',
      'Deaktiviere alle Banner und Töne für Instagram, TikTok, Snapchat und YouTube.',
      'Behalte Benachrichtigungen nur für direkte 1:1-Anrufe oder SMS von Familie und engsten Freunden.',
      'Deaktiviere rote Zähler-Badges auf App-Icons (sie erzeugen künstliche Dringlichkeit).',
      'Teste diese Einstellung für mindestens drei Tage.',
    ],
    scientificTip:
      'Studien zeigen, dass allein das Wissen um stumme Geräte die kognitive Leistung bei Konzentrationsaufgaben messbar steigert.',
  },
  {
    id: 'schlafzeit',
    title: 'Handyfreie Zone vor dem Schlafen',
    tag: 'Schlafqualität',
    duration: 'Täglich abends',
    shortDesc: 'Besserer Tiefschlaf und erholtes Aufwachen am nächsten Schultag.',
    description:
      'Die letzte Stunde vor dem Schlafen entscheidet über deine Melatonin-Ausschüttung und Schlafarchitektur. Ohne spätes Scrollen sinkt dein Puls schneller und du erreichst tiefere Schlafphasen.',
    steps: [
      'Lege eine feste Uhrzeit fest (z.B. 21:30 Uhr), ab der dein Handy Feierabend hat.',
      'Platziere das Ladekabel bewusst im Flur, Wohnzimmer oder am anderen Ende des Zimmers.',
      'Verwende einen separaten analogen oder digitalen Wecker statt der Handy-Weckfunktion.',
      'Ersetze das späte Scrollen durch 15 Minuten Lesen, Musik oder kurzes Dehnen.',
    ],
    scientificTip:
      'Blaues Licht hemmt die Melatoninsynthese. Ein handyfreier Puffer von 45 Minuten vor dem Einschlafen verbessert die Schlafqualität messbar.',
  },
  {
    id: 'detox-challenge',
    title: 'Wochenend-Micro-Detox',
    tag: 'Challenge',
    duration: 'Halber oder ganzer Tag',
    shortDesc: 'Erlebe, wie viel echte Zeit und Ruhe ohne Social Media frei wird.',
    description:
      'Kein ewiger Verzicht, sondern ein geplantes Experiment. Du wirst erstaunt sein, wie viele Gedanken, Hobbys und echte Erlebnisse in einen handyfreien Nachmittag passen.',
    steps: [
      'Kündige deinen besten Freunden kurz an: „Bin heute Nachmittag mal offline, bei Dringendem kurz anrufen.“',
      'Schalte das Smartphone für 6 Stunden komplett aus oder aktiviere den Flugmodus in einer Schublade.',
      'Plane eine konkrete Aktivität: Fahrradtour, Kochen, Skaten, Sport oder Zeichnen.',
      'Schreibe nach den 6 Stunden kurz auf: Wann hast du reflexartig danach gesucht? Wie war das Gefühl?',
    ],
    scientificTip:
      'Geplante Auszeiten reduzieren die Angst, etwas zu verpassen (FOMO), da die Unerreichbarkeit vorab klar kommuniziert wurde.',
  },
  {
    id: 'bewusstes-scrollen',
    title: 'Die 3-Fragen-Methode vor dem Entsperren',
    tag: 'Achtsamkeit',
    duration: '30 Sekunden',
    shortDesc: 'Vom automatischen Griff zum bewussten Nutzen.',
    description:
      'Unterbrich die Schleife zwischen Langeweile und automatischer Handynutzung. Schon 5 Sekunden Innehalten aktivieren dein rationales Großhirn.',
    steps: [
      'Sobald du das Smartphone in die Hand nimmst, halte für 3 Sekunden inne.',
      'Frage dich Frage 1: „Warum entsperre ich gerade? (Langeweile, Stress, Neugier oder konkreter Grund?)“',
      'Frage dich Frage 2: „Wie viel Zeit möchte ich mir dafür geben?“ (z.B. 10 Minuten mit Timer)',
      'Frage dich Frage 3: „Wie möchte ich mich danach fühlen?“',
      'Entscheide erst nach diesen drei Gedanken, ob du die App öffnest.',
    ],
  },
  {
    id: 'atemübung',
    title: '4-7-8 Beruhigungs-Atmung',
    tag: 'Nervensystem',
    duration: '3 min',
    shortDesc: 'Aktiviert den Parasympathikus bei innerer Unruhe oder FOMO.',
    description:
      'Wenn das Weglegen des Handys ein kribbeliges Gefühl von Unruhe auslöst, hilft diese bewährte Atemtechnik, den Vagusnerv zu stimulieren und den Herzschlag zu beruhigen.',
    steps: [
      'Setze dich aufrecht hin und entspanne deine Schultern.',
      'Atme ruhig 4 Sekunden lang durch die Nase ein.',
      'Halte den Atem für 7 Sekunden sanft an.',
      'Atme langsam und hörbar 8 Sekunden lang durch den Mund aus.',
      'Wiederhole diesen Zyklus viermal hintereinander.',
    ],
    scientificTip:
      'Ein verlängertes Ausatmen senkt die Herzfrequenz und signalisiert dem Gehirn sofortige Sicherheit.',
  },
  {
    id: 'kein-sm-morgens',
    title: 'Morgen-Fokus: 20 Minuten offline nach dem Erwachen',
    tag: 'Morgenroutine',
    duration: '7 Tage Testphase',
    shortDesc: 'Starte deinen Schultag mit eigenen Gedanken statt fremden Meinungen.',
    description:
      'Wer morgens als Erstes Instagram oder TikTok öffnet, startet den Tag im Reaktions- und Vergleichsmodus. Starte stattdessen bei dir selbst.',
    steps: [
      'Schalte das Smartphone morgens erst ein, nachdem du aufgestanden bist, Zähne geputzt und gefrühstückt hast.',
      'Nutze die ersten 20 Minuten für Licht am Fenster, ein Glas Wasser und das Packen der Schultasche.',
      'Öffne Nachrichten erst auf dem Weg zur Schule oder kurz vor Verlassen des Hauses.',
      'Notiere nach 7 Tagen: Fühlt sich der Schulstart entspannter an?',
    ],
  },
];

interface HelpProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function Help({ state, setState }: HelpProps) {
  const { t } = useI18n();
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

  const completedCount = EXERCISES.filter((e) => isCompleted(e.id)).length;
  const progressPct = Math.round((completedCount / EXERCISES.length) * 100);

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
            {completedCount}/{EXERCISES.length}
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
          <span>{completedCount} / {EXERCISES.length}</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden bg-slate-100">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #91E6AD 0%, #28B85C 100%)',
            }}
          />
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-3.5">
        {EXERCISES.map((ex) => {
          const isDone = isCompleted(ex.id);
          const isOpen = expandedId === ex.id;

          return (
            <div
              key={ex.id}
              className="card transition-all"
              style={{
                borderColor: isDone ? 'var(--accent)' : isOpen ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: isDone ? 'var(--surface)' : 'var(--surface)',
              }}
            >
              {/* Header Row */}
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleExercise(ex.id)}
                  className="mt-0.5 text-emerald-600 hover:scale-110 transition-transform flex-shrink-0"
                  aria-label={isDone ? 'Als unerledigt markieren' : 'Als ausprobiert markieren'}
                >
                  {isDone ? (
                    <CheckCircle2 size={22} className="text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Circle size={22} className="text-slate-300" />
                  )}
                </button>

                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => setExpandedId(isOpen ? null : ex.id)}
                >
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span
                      className={`text-sm sm:text-base font-bold ${
                        isDone ? 'line-through text-slate-400' : 'text-emerald-950'
                      }`}
                    >
                      {ex.title}
                    </span>
                    <span className="tag text-[10px]">{ex.tag}</span>
                    {isDone && (
                      <span className="tag text-[10px] bg-emerald-100 text-emerald-800 border-emerald-300">
                        Ausprobiert ✓
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <RealisticClockIcon size={15} />
                    <span className="font-semibold text-slate-700">{ex.duration}</span>
                    <span>·</span>
                    <span className="truncate">{ex.shortDesc}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : ex.id)}
                  className="p-1 text-slate-400 hover:text-emerald-700 transition-colors flex-shrink-0"
                  aria-label={isOpen ? 'Einklappen' : 'Ausklappen'}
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
                      <strong className="block mb-0.5 text-emerald-900">{t('help.scienceTitle')}</strong>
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
