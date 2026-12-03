import { useState } from 'react';
import {
  ChevronRight, ChevronLeft, Check, BookOpen, Brain, Sparkles,
  CheckCircle2, XCircle, Zap
} from 'lucide-react';
import { RealisticTrophyIcon } from '../components/RealisticIcons';
import { AppState, LessonProgress } from '../types';
import { updateLessonProgress, saveState } from '../storage';
import { useI18n } from '../i18n';

interface Lesson {
  id: string;
  title: string;
  tag: string;
  readTime: string;
  summary: string;
  content: Section[];
  quiz: QuizQuestion[];
}

interface Section {
  type: 'text' | 'fact' | 'example' | 'heading';
  content: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

const LESSONS: Lesson[] = [
  {
    id: 'gehirn',
    title: 'Wie beeinflussen soziale Medien unser Gehirn?',
    tag: 'Neurowissenschaft',
    readTime: '5 min',
    summary: 'Warum Jugendliche besonders empfänglich für digitale Reize sind und was im Belohnungszentrum geschieht.',
    content: [
      {
        type: 'text',
        content:
          'Soziale Medien sind meisterhaft darin gestaltet, unsere Aufmerksamkeit zu binden. Um zu verstehen, warum das so mühelos funktioniert, lohnt sich ein Blick auf die Reifung des menschlichen Gehirns in der Jugend.',
      },
      { type: 'heading', content: 'Die Gehirnentwicklung im Jugendalter' },
      {
        type: 'text',
        content:
          'Im Alter von 14 bis 18 Jahren befindet sich das Gehirn in einer intensiven Umbauphase. Das limbische System – zuständig für Emotionen, Neugier und die Suche nach sozialer Anerkennung – ist bereits voll aktiv. Der präfrontale Kortex hingegen, der als innere Vernunftbremse für Impulskontrolle und langfristige Planung sorgt, reift erst bis Mitte zwanzig vollständig aus.',
      },
      {
        type: 'fact',
        content:
          'Wissenschaftlicher Fakt: Jugendliche reagieren neurobiologisch messbar stärker auf soziale Belohnungen (Likes, Kommentare, Blicke) als Kinder oder ältere Erwachsene. Das ist evolutionär sinnvoll für das Finden der eigenen Rolle in der Gruppe.',
      },
      { type: 'heading', content: 'Variable Belohnung: Das Spielautomaten-Prinzip' },
      {
        type: 'text',
        content:
          'Social-Media-Feeds arbeiten mit dem Prinzip der variablen Belohnung. Du weißt vor dem Wischen nie, ob der nächste Clip lustig, langweilig oder spektakulär ist. Genau diese Ungewissheit führt zu wiederholter Dopaminausschüttung.',
      },
      {
        type: 'example',
        content:
          'Alltagsbeispiel: Du möchtest nur kurz die Uhrzeit nachsehen, siehst ein rotes Benachrichtigungs-Badge und bist 20 Minuten später noch auf der Entdecken-Seite. Dieser Automatismus ist kein persönlicher Willensmangel, sondern das Ergebnis von Verhaltenspsychologie im Interface-Design.',
      },
    ],
    quiz: [
      {
        question: 'Warum sind Jugendliche besonders empfänglich für Likes und Benachrichtigungen?',
        options: [
          'Weil Jugendliche weniger Schlaf brauchen',
          'Weil das emotionale Belohnungssystem früher reift als die rationale Impulskontrolle',
          'Weil Jugendliche keine Hobbys haben',
          'Weil Social Media nur für Jugendliche entwickelt wird',
        ],
        correct: 1,
        explanation:
          'Das limbische Belohnungssystem ist in der Pubertät hochempfindlich, während der präfrontale Kortex (Impulskontrolle) noch reift.',
      },
      {
        question: 'Was versteht man unter „variabler Belohnung“ in Apps?',
        options: [
          'Dass Apps monatlich unterschiedlich viel Geld kosten',
          'Dass Reize und Inhalte unvorhersehbar auftreten, was die Neugier maximiert',
          'Dass man immer genau weiß, was als Nächstes kommt',
          'Dass die App-Farben sich täglich ändern',
        ],
        correct: 1,
        explanation:
          'Unvorhersehbare Belohnungen (wie beim Spielautomaten) halten die Aufmerksamkeit besonders stark aufrecht.',
      },
    ],
  },
  {
    id: 'dopamin',
    title: 'Dopamin und das Belohnungssystem',
    tag: 'Psychologie',
    readTime: '6 min',
    summary: 'Die Rolle des Botenstoffs Dopamin bei der Motivation und warum schnelle Kicks anstrengend werden können.',
    content: [
      {
        type: 'text',
        content:
          'Dopamin wird in den Medien oft vereinfacht als „Glückshormon“ bezeichnet. In der Hirnforschung versteht man Dopamin jedoch präziser als das Molekül des Verlangens und der Motivation („Wollen“, nicht „Mögen“).',
      },
      { type: 'heading', content: 'Die Erwartung treibt uns an' },
      {
        type: 'text',
        content:
          'Dopamin wird bereits ausgeschüttet, wenn wir eine mögliche Belohnung erwarten – etwa beim Aufleuchten des Bildschirms oder beim Öffnen von Instagram. Es erzeugt einen Drang, aktiv nachzuschauen.',
      },
      {
        type: 'fact',
        content:
          'Fakt: Nach einem schnellen Dopaminkick fällt das Niveau kurzfristig unter den Ausgangswert. Dieser leichte Tiefpunkt erzeugt das Bedürfnis, sofort weiterzuscrollen, um das Niveau wieder anzuheben.',
      },
      { type: 'heading', content: 'Schnelle Kicks vs. tiefe Zufriedenheit' },
      {
        type: 'text',
        content:
          'Kurze Videos (TikTok, Shorts, Reels) bieten blitzschnelle Reizwechsel im Sekundentakt. Gewöhnt sich das Gehirn an diese extrem hohe Reizdichte, können langsamere Aktivitäten wie das Lesen eines Buches, Lernen oder aufmerksames Zuhören zunächst zäh und langweilig wirken.',
      },
      {
        type: 'example',
        content:
          'Alltagsbeispiel: Du sitzt an einer Matheaufgabe. Nach 3 Minuten greift die Hand automatisch zum Handy, um für 30 Sekunden Reize zu tanken. Das Gehirn wählt den Weg des geringsten energetischen Widerstands.',
      },
    ],
    quiz: [
      {
        question: 'Welche Hauptfunktion hat der Botenstoff Dopamin?',
        options: [
          'Er reguliert die Verdauung',
          'Er steuert Antrieb, Motivation und die Erwartung von Belohnung',
          'Er macht uns augenblicklich müde',
          'Er senkt den Puls auf Null',
        ],
        correct: 1,
        explanation:
          'Dopamin treibt uns an, Belohnungen zu suchen und Neues zu entdecken – es ist das Molekül der Motivation.',
      },
    ],
  },
  {
    id: 'psychische-gesundheit',
    title: 'Social Media und psychische Gesundheit',
    tag: 'Gesundheit',
    readTime: '7 min',
    summary: 'Was aktuelle Meta-Studien wirklich aussagen: Zusammenhänge, Nuancen und individuelle Faktoren.',
    content: [
      {
        type: 'text',
        content:
          'Die Diskussion, ob Social Media krank macht, wird oft schwarz-weiß geführt. Die wissenschaftliche Datenlage ist differenzierter: Es kommt entscheidend auf die Nutzungsart und die eigene Ausgangslage an.',
      },
      { type: 'heading', content: 'Korrelation ist keine Kausalität' },
      {
        type: 'text',
        content:
          'Zahlreiche Studien belegen zwar einen statistischen Zusammenhang zwischen sehr hoher Nutzungsdauer (> 4–5 Stunden täglich) und Symptomen wie innerer Unruhe oder Niedergeschlagenheit. Allerdings ist oft unklar: Führt Social Media zu Unwohlsein – oder flüchten sich Jugendliche, denen es ohnehin nicht gut geht, häufiger in den virtuellen Raum?',
      },
      {
        type: 'fact',
        content:
          'Forschungsergebnis: Jugendliche, die Social Media aktiv nutzen (mit Freunden chatten, eigene kreative Inhalte teilen), berichten deutlich seltener von Einsamkeit als jene, die stundenlang rein passiv durch fremde Feeds scrollen.',
      },
      { type: 'heading', content: 'Wann wird die Nutzung riskant?' },
      {
        type: 'text',
        content:
          'Bedenklich wird es, wenn Social Media reale Schutzfaktoren verdrängt: ausreichend Schlaf, Bewegung, persönliche Freundschaften und Schulerfolg. Bleiben diese Grundpfeiler stabil, ist maßvolle Social-Media-Nutzung meist unproblematisch.',
      },
      {
        type: 'example',
        content:
          'Alltagsbeispiel: Wenn du nach einem Schultag 30 Minuten lustige Memes mit Klassenkameraden austauschst, kann das entspannen. Wenn du jedoch bis 2 Uhr morgens scrollst und am nächsten Tag übermüdet bist, leidet dein Wohlbefinden.',
      },
    ],
    quiz: [
      {
        question: 'Welche Nutzungsart von Social Media ist laut Studien tendenziell gesünder?',
        options: [
          'Stundenlanges passives Konsumieren fremder Luxus-Profile',
          'Aktiver Austausch mit realen Freunden und kreatives Mitgestalten',
          'Nutzung ausschließlich spät in der Nacht',
          'Möglichst vielen fremden Influencern folgen',
        ],
        correct: 1,
        explanation:
          'Aktive soziale Interaktion stärkt Beziehungen, während passives Vergleichen Einsamkeit und Neid fördern kann.',
      },
    ],
  },
  {
    id: 'selbstwert',
    title: 'Selbstwertgefühl und sozialer Vergleich',
    tag: 'Psychologie',
    readTime: '6 min',
    summary: 'Warum der ständige Vergleich mit kuratierten Scheinwelten unser Selbstbild belasten kann.',
    content: [
      {
        type: 'text',
        content:
          'Menschen vergleichen sich natürlicherweise mit ihrem Umfeld. In früheren Zeiten war dieser Vergleich auf die Schulklasse oder den Sportverein begrenzt. Heute vergleichen wir uns rund um die Uhr mit den optisch und finanziell privilegiertesten Menschen weltweit.',
      },
      { type: 'heading', content: 'Das Phänomen des „Highlight-Reels“' },
      {
        type: 'text',
        content:
          'Ein Profil zeigt fast immer nur die Spitze des Eisbergs: perfekte Beleuchtung, schmeichelhafte Posen, Filter, Make-up und die glücklichsten Momente. Niemand teilt die 40 misslungenen Schnappschüsse davor oder den langweiligen Regentag.',
      },
      {
        type: 'fact',
        content:
          'Psychologischer Effekt: Wenn wir unsere eigenen ungeschminkten Alltagssorgen mit den kuratierten Höhepunkten anderer vergleichen, schneiden wir im Kopf zwangsläufig schlechter ab („Aufwärtsvergleich“).',
      },
      { type: 'heading', content: 'Körperbild und Schönheitsideale' },
      {
        type: 'text',
        content:
          'Bearbeitungs-Tools und KI-Filter verändern Gesichter und Körper oft unbemerkt. Das Auge gewöhnt sich an künstliche Perfektion, sodass reale Merkmale (Hautunreinheiten, normale Körperformen) plötzlich als Makel wahrgenommen werden.',
      },
      {
        type: 'example',
        content:
          'Tipp für den Alltag: Mach einen Feed-Frühjahrsputz. Entfolge allen Profilen, nach deren Betrachtung du dich kleiner, hässlicher oder unzulänglicher fühlst. Du schuldest niemandem dein Abonnement.',
      },
    ],
    quiz: [
      {
        question: 'Was versteht man unter dem Begriff „Highlight-Reel“?',
        options: [
          'Ein neues Kamera-Feature in Smartphones',
          'Die Tendenz, online fast nur die besten, geschönten Momente zu teilen',
          'Eine Funktion zum Löschen von Videos',
          'Ein beliebter Tanztrend',
        ],
        correct: 1,
        explanation:
          'Ein Highlight-Reel zeigt nur Best-of-Momente. Der Vergleich mit dem eigenen Normalzustand verzerrt die Realität.',
      },
    ],
  },
  {
    id: 'schlaf',
    title: 'Einfluss auf Schlaf und Konzentration',
    tag: 'Gesundheit',
    readTime: '5 min',
    summary: 'Wie Blaulicht, Melatonin und ständige Benachrichtigungen unsere Erholung beeinflussen.',
    content: [
      {
        type: 'text',
        content:
          'Guter Schlaf ist die Basis für gute Noten, emotionale Ausgeglichenheit und sportliche Leistungsfähigkeit. Doch bei über 70 % aller Jugendlichen liegt das Smartphone nachts in Griffweite.',
      },
      { type: 'heading', content: 'Blaulicht und die Melatonin-Bremse' },
      {
        type: 'text',
        content:
          'Das kurzwellige blaue Licht von Handy-Displays signalisiert den Fotorezeptoren im Auge: „Es ist Mittag!“. Dadurch wird die Ausschüttung des Schlafhormons Melatonin gehemmt, was das Einschlafen um bis zu eine Stunde verzögern kann.',
      },
      {
        type: 'fact',
        content:
          'Neurologischer Fakt: Noch gravierender als das Licht ist die psychologische Aktivierung. Ein spannender Chat, ein empörendes Video oder Gaming versetzen das Gehirn in Alarmbereitschaft („Fight or Flight“ statt „Rest and Digest“).',
      },
      { type: 'heading', content: 'Konzentrations-Fragmentierung' },
      {
        type: 'text',
        content:
          'Jeder Ping unterbricht den sogenannten „Deep Work“-Zustand. Das Gehirn benötigt im Schnitt 10 bis 15 Minuten, um nach einer Ablenkung wieder zur vollen Konzentration auf eine Schulaufgabe zurückzukehren.',
      },
      {
        type: 'example',
        content:
          'Empfehlung: Richte dir eine feste Lade-Station außerhalb des Schlafzimmers ein (z.B. im Flur) und verwende einen klassischen Wecker. Viele berichten bereits nach drei Tagen von spürbar mehr Energie am Morgen.',
      },
    ],
    quiz: [
      {
        question: 'Welches Schlafhormon wird durch Displaylicht am Abend unterdrückt?',
        options: ['Adrenalin', 'Melatonin', 'Insulin', 'Koffein'],
        correct: 1,
        explanation:
          'Melatonin steuert den Tag-Nacht-Rhythmus. Blaues Licht hemmt seine Produktion und verzögert das Einschlafen.',
      },
    ],
  },
  {
    id: 'algorithmen',
    title: 'Algorithmen und endloses Scrollen',
    tag: 'Technologie',
    readTime: '6 min',
    summary: 'Wie Empfehlungs-Systeme funktionieren und warum deine Verweildauer das Geschäftsmodell ist.',
    content: [
      {
        type: 'text',
        content:
          'Die meisten Social-Media-Apps sind kostenlos. Doch ein bekanntes Sprichwort der Tech-Branche besagt: „Wenn du nicht für das Produkt bezahlst, bist du das Produkt.“ Genauer gesagt: Deine Aufmerksamkeit ist die Ware.',
      },
      { type: 'heading', content: 'Die Währung: Time on Device' },
      {
        type: 'text',
        content:
          'Plattformen verdienen ihr Geld mit digitaler Werbeeinblendung. Je mehr Minuten du pro Tag in der App verbringst, desto mehr Anzeigen können geschaltet werden. Algorithmen werden daher primär darauf trainiert, Verweildauer (Watchtime) zu maximieren – nicht dein Wohlbefinden.',
      },
      {
        type: 'fact',
        content:
          'Technischer Hintergrund: Infinite Scroll (Endloses Scrollen) wurde bewusst erfunden, um sogenannte „Stopp-Signale“ zu beseitigen. Bei Büchern gibt es Kapitelenden, bei Zeitungen Seiten; der Feed hingegen hört niemals auf.',
      },
      { type: 'heading', content: 'Wie dich der Algorithmus scannt' },
      {
        type: 'text',
        content:
          'Es zählen nicht nur Likes. Der Algorithmus misst, wie viele Millisekunden du bei einem Video innehältst, ob du die Kommentare liest oder es an Freunde weiterleitest. Aus Tausenden Datenpunkten entsteht ein genaues psychologisches Profil deiner Interessen und Schwachstellen.',
      },
      {
        type: 'example',
        content:
          'Gegenstrategie: Schaffe künstliche Stopp-Signale. Nutze Bildschirmsperren, deaktiviere Autoplay-Videos und nutze YouTube oder Instagram im Browser statt in der App.',
      },
    ],
    quiz: [
      {
        question: 'Worauf sind Empfehlungs-Algorithmen wirtschaftlich hauptsächlich optimiert?',
        options: [
          'Auf das seelische Wohlbefinden der Nutzer',
          'Auf maximale Bildschirm- und Nutzungszeit zur Steigerung von Werbeeinnahmen',
          'Auf schulische Weiterbildung',
          'Auf das Einsparen von Akkukapazität',
        ],
        correct: 1,
        explanation:
          'Werbefinanzierte Plattformen optimieren Algorithmen für Verweildauer, da mehr Zeit zu höheren Werbeeinnahmen führt.',
      },
    ],
  },
  {
    id: 'positives',
    title: 'Positive Seiten sozialer Medien',
    tag: 'Chancen',
    readTime: '5 min',
    summary: 'Gemeinschaft, Bildung, Kreativität und Aktivismus: Wo Social Media das Leben bereichert.',
    content: [
      {
        type: 'text',
        content:
          'Eine faire Analyse erfordert den Blick auf beide Seiten. Social Media ist ein wirkmächtiges Werkzeug – und bringt enorme positive Potenziale mit sich, wenn es reflektiert eingesetzt wird.',
      },
      { type: 'heading', content: 'Vernetzung und Identitätsfindung' },
      {
        type: 'text',
        content:
          'Für Jugendliche mit speziellen Hobbys (Coding, seltene Sportarten, Kunst, Nischenmusik) bieten Online-Communities die Chance, Gleichgesinnte weltweit zu finden. Auch für marginalisierte Gruppen oder bei seltenen Fragestellungen bietet das Netz wertvollen Rückhalt.',
      },
      {
        type: 'fact',
        content:
          'Chance: Unzählige Jugendliche erlernen über Plattformen wie YouTube oder TikTok Fremdsprachen, Programmiersprachen, Instrumente oder vertiefen Schulwissen in Biologie, Geschichte und Physik.',
      },
      { type: 'heading', content: 'Demokratie & gesellschaftliches Engagement' },
      {
        type: 'text',
        content:
          'Jugendbewegungen wie Fridays for Future, mentale Aufklärung oder Spendenaktionen für soziale Zwecke haben gezeigt, wie soziale Medien jungen Menschen eine starke Stimme geben können.',
      },
      {
        type: 'example',
        content:
          'Fazit: Das Ziel ist nicht der Verzicht („Abstinenz“), sondern **digitale Souveränität**. Nutze Social Media als Werkzeug für deine echten Ziele – lass dich nicht vom Werkzeug benutzen.',
      },
    ],
    quiz: [
      {
        question: 'Wie lautet das Fazit für einen zeitgemäßen Umgang mit sozialen Medien?',
        options: [
          'Vollständiger Verzicht auf alle elektronischen Geräte',
          'Digitale Souveränität: Das Smartphone bewusst und gezielt als Werkzeug nutzen',
          'Social Media ohne jegliche Regeln rund um die Uhr konsumieren',
          'Nur noch offline Bücher lesen und nichts anderes',
        ],
        correct: 1,
        explanation:
          'Digitale Souveränität bedeutet, Technik selbstbestimmt für eigene Ziele einzusetzen, ohne sich von ihr lenken zu lassen.',
      },
    ],
  },
];

interface LearnProps {
  state: AppState;
  setState: (s: AppState) => void;
}

export default function Learn({ state, setState }: LearnProps) {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'reading' | 'quiz'>('reading');
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const currentLesson = selectedId ? LESSONS.find((l) => l.id === selectedId) : null;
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

  const completedCount = LESSONS.filter((l) => isCompleted(l.id)).length;
  const progressPct = Math.round((completedCount / LESSONS.length) * 100);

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
            <BookOpen size={14} /> Lektion lesen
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
            <Zap size={14} /> Wissenstest ({currentLesson.quiz.length})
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
                    <div className="flex items-center gap-2 font-bold mb-1 text-emerald-800">
                      <Sparkles size={16} />
                      <span>Fakten-Check</span>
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
                      <span>Alltagsbeispiel</span>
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
                Lektion verstanden? Teste dein Wissen!
              </div>
              <button className="btn-primary text-xs" onClick={() => setActiveTab('quiz')}>
                <span>Zum Wissenstest</span>
                <ChevronRight size={15} />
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
                    <span className="tag text-[10px]">Frage {qIdx + 1}</span>
                    {quizSubmitted && (
                      <span className="text-xs font-bold">
                        {selectedOpt === q.correct ? (
                          <span className="text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 size={15} /> Richtig
                          </span>
                        ) : (
                          <span className="text-red-500 flex items-center gap-1">
                            <XCircle size={15} /> Nicht ganz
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
                          className="w-full text-left px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all border flex items-center justify-between"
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
                      <strong className="block mb-0.5">Erklärung:</strong> {q.explanation}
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
                <span>Antworten prüfen</span>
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
                  Wissenstest abgeschlossen!
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  {currentLesson.quiz.every((q, idx) => quizAnswers[idx] === q.correct)
                    ? 'Perfekt! Du hast alle Fragen auf Anhieb richtig beantwortet.'
                    : 'Gute Arbeit! Lies dir die Erklärungen bei den Fragen durch.'}
                </p>
                <button className="btn-secondary text-xs" onClick={() => setSelectedId(null)}>
                  Zurück zu allen Lektionen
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
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-100 text-emerald-800 font-extrabold text-sm">
            {completedCount}/{LESSONS.length}
          </div>
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
              Fortschritt
            </div>
            <div className="text-[11px] text-slate-500">{progressPct}% abgeschlossen</div>
          </div>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="card p-4">
        <div className="flex items-center justify-between text-xs font-bold mb-2" style={{ color: 'var(--ink)' }}>
          <span>Lernfortschritt</span>
          <span>{completedCount} von {LESSONS.length} Lektionen abgeschlossen</span>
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

      {/* Lesson Cards Grid */}
      <div className="space-y-3">
        {LESSONS.map((lesson, idx) => {
          const isDone = isCompleted(lesson.id);
          const passed = isQuizPassed(lesson.id);

          return (
            <div
              key={lesson.id}
              onClick={() => handleOpenLesson(lesson.id)}
              className="card card-hover cursor-pointer p-4 sm:p-5 flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Index / Status Icon */}
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 font-extrabold text-sm transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: isDone ? 'var(--accent-soft)' : 'var(--raised)',
                    color: isDone ? 'var(--ink)' : 'var(--ink-secondary)',
                    border: isDone ? '1px solid var(--accent)' : '1px solid var(--border-hairline)',
                  }}
                >
                  {isDone ? <Check size={20} className="text-emerald-700" strokeWidth={3} /> : idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="tag text-[10px]">{lesson.tag}</span>
                    <span className="text-[11px] font-medium text-slate-400">· {lesson.readTime}</span>
                    {passed && (
                      <span className="tag text-[10px] bg-emerald-100 text-emerald-800 border-emerald-300">
                        Test bestanden ✓
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold truncate group-hover:text-emerald-700 transition-colors"
                    style={{ color: 'var(--ink)' }}>
                    {lesson.title}
                  </h3>

                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {lesson.summary}
                  </p>
                </div>
              </div>

              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:translate-x-1"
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
