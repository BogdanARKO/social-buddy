import type { LangCode } from './core';

export interface LessonSection {
  type: 'heading' | 'text' | 'fact' | 'example';
  content: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface LocalizedLesson {
  id: string;
  title: string;
  tag: string;
  readTime: string;
  summary: string;
  content: LessonSection[];
  quiz: QuizQuestion[];
}

export interface LearnUiLabels {
  readTab: string;
  quizTab: string;
  factLabel: string;
  exampleLabel: string;
  explanationLabel: string;
  checkAnswersBtn: string;
  quizDoneTitle: string;
  quizPerfectDesc: string;
  quizGoodDesc: string;
  backToAllBtn: string;
  completedBadge: string;
  openLessonBtn: string;
  reviewLessonBtn: string;
  quizCountSuffix: string;
  progressCardLabel: string;
  progressTitle: string;
  learningProgressTitle: string;
  passedBadge: string;
  completedWord: string;
  ofWord: string;
  quizCtaTitle: string;
  questionLabel: string;
  correctLabel: string;
  almostRightLabel: string;
}

export const LEARN_LOCALES: Record<LangCode, { ui: LearnUiLabels; lessons: LocalizedLesson[] }> = {
  de: {
    ui: {
      readTab: 'Lektion lesen',
      quizTab: 'Wissenstest',
      factLabel: 'Fakten-Check',
      exampleLabel: 'Alltagsbeispiel',
      explanationLabel: 'Erklärung:',
      checkAnswersBtn: 'Antworten prüfen',
      quizDoneTitle: 'Wissenstest abgeschlossen!',
      quizPerfectDesc: 'Perfekt! Du hast alle Fragen auf Anhieb richtig beantwortet.',
      quizGoodDesc: 'Gute Arbeit! Lies dir die Erklärungen bei den Fragen durch.',
      backToAllBtn: 'Zurück zu allen Lektionen',
      completedBadge: 'Abgeschlossen',
      openLessonBtn: 'Lektion öffnen',
      reviewLessonBtn: 'Nochmal ansehen',
      quizCountSuffix: 'Quiz-Fragen',
      progressCardLabel: 'Lektionen gemeistert',
      progressTitle: 'Fortschritt',
      learningProgressTitle: 'Lernfortschritt',
      passedBadge: 'Bestanden',
      completedWord: 'abgeschlossen',
      ofWord: 'von',
      quizCtaTitle: 'Lektion verstanden? Teste dein Wissen!',
      questionLabel: 'Frage',
      correctLabel: 'Richtig',
      almostRightLabel: 'Nicht ganz',
    },
    lessons: [
      {
        id: 'gehirn',
        title: 'Was passiert im Gehirn beim Scrollen?',
        tag: 'Neurobiologie',
        readTime: '4 Min.',
        summary: 'Warum kurze Clips und Endlos-Feeds unsere Aufmerksamkeitsspanne verändern und den präfrontalen Kortex ermüden.',
        content: [
          { type: 'heading', content: 'Schnelle Reize vs. tiefes Denken' },
          {
            type: 'text',
            content:
              'Beim schnellen Scrollen wechselt dein Gehirn im Sekundentakt zwischen neuen Themen, Emotionen und Gesichtern. Dieser ständige Kontextwechsel kostet den präfrontalen Kortex viel Energie – jene Region, die für Planung, Impulskontrolle und ruhige Konzentration zuständig ist.',
          },
          {
            type: 'fact',
            content:
              'Studien zu Aufgabenwechseln zeigen: Nach häufigen Mikro-Unterbrechungen braucht das Gehirn spürbar länger, um wieder in tiefes Lernen oder ruhiges Lesen einzutauchen.',
          },
          { type: 'heading', content: 'Warum Aufhören oft schwerfällt' },
          {
            type: 'text',
            content:
              'Plattformen entfernen natürliche Stoppsignale wie Seitenenden. Ohne sichtbares Ende verlässt sich das Gehirn auf den nächsten visuellen Impuls statt auf eine bewusste Entscheidung.',
          },
          {
            type: 'example',
            content:
              'Du willst nur schnell eine Nachricht beantworten, wischt noch einen Clip weiter und merkst erst 25 Minuten später, dass die Pause schon vorbei ist.',
          },
        ],
        quiz: [
          {
            question: 'Welche Gehirnregion wird durch ständige Reizwechsel beim Scrollen besonders beansprucht?',
            options: [
              'Der präfrontale Kortex (zuständig für Fokus und Impulskontrolle)',
              'Das Kleinhirn (nur für Gleichgewicht zuständig)',
              'Der Sehnerv schaltet sich komplett ab',
            ],
            correct: 0,
            explanation: 'Der präfrontale Kortex steuert Aufmerksamkeit und bewusste Entscheidungen und ermüdet durch häufige Kontextwechsel.',
          },
          {
            question: 'Was erschwert beim Endlos-Feed das rechtzeitige Aufhören?',
            options: [
              'Zu große Schriftarten',
              'Fehlende natürliche Stoppsignale wie ein Seitenende',
              'Fehlende Farben auf dem Bildschirm',
            ],
            correct: 1,
            explanation: 'Endlos-Feeds laden ununterbrochen neue Inhalte nach, sodass kein natürlicher Moment zum Innehalten entsteht.',
          },
        ],
      },
      {
        id: 'dopamin',
        title: 'Die Dopamin-Schleife & unvorhersehbare Belohnung',
        tag: 'Psychologie',
        readTime: '4 Min.',
        summary: 'Warum gerade die Ungewissheit beim Aktualisieren des Feeds stärker zieht als garantierte Inhalte.',
        content: [
          { type: 'heading', content: 'Vorfreude statt Sättigung' },
          {
            type: 'text',
            content:
              'Dopamin wird oft als Glückshormon missverstanden. Tatsächlich ist es vor allem ein Antriebs- und Erwartungsbote: Es steigt besonders dann, wenn wir auf eine mögliche, aber unsichere Belohnung hoffen.',
          },
          {
            type: 'fact',
            content:
              'In der Verhaltenspsychologie nennt man dieses Muster variable Verstärkung: Gerade weil nicht jeder Post spannend ist, bleibt die Neugier auf den nächsten Wisch hoch.',
          },
          { type: 'heading', content: 'Pull-to-Refresh als Gewohnheitsschleife' },
          {
            type: 'text',
            content:
              'Langeweile oder leichter Stress wirken als Auslöser, das Griff zum Handy als Routine, und ein einzelner überraschender Clip als Belohnung. Mit der Zeit greift die Hand fast automatisch zum Gerät.',
          },
          {
            type: 'example',
            content:
              'Du schließt eine App, legst das Handy ab und öffnest genau dieselbe App drei Minuten später erneut, obwohl nichts Neues ansteht.',
          },
        ],
        quiz: [
          {
            question: 'Wann schüttet das Gehirn beim Feed-Nutzen besonders viel Dopamin aus?',
            options: [
              'Bei langem, ruhigem Nachdenken ohne Reize',
              'In der Erwartung einer unvorhersehbaren Belohnung beim Scrollen',
              'Nur wenn man das Handy komplett ausschaltet',
            ],
            correct: 1,
            explanation: 'Dopamin treibt vor allem die Erwartung und Suche nach dem nächsten interessanten Reiz an.',
          },
          {
            question: 'Wie nennt die Psychologie unregelmäßige, überraschende Treffer im Feed?',
            options: ['Variable Verstärkung', 'Thermische Sättigung', 'Optische Akkommodation'],
            correct: 0,
            explanation: 'Variable Verstärkung hält Neugier hoch, weil der nächste Inhalt unerwartet interessant sein könnte.',
          },
        ],
      },
      {
        id: 'psychische-gesundheit',
        title: 'Mentale Balance, FOMO & soziale Vergleiche',
        tag: 'Wohlbefinden',
        readTime: '5 Min.',
        summary: 'Wie ständige Erreichbarkeit und Highlight-Feeds die innere Ruhe beeinflussen und wie du gegensteuerst.',
        content: [
          { type: 'heading', content: 'Highlight-Reel gegen eigenen Alltag' },
          {
            type: 'text',
            content:
              'In Feeds sehen wir meist kuratierte Höhepunkte anderer Menschen. Unser Gehirn vergleicht diese glänzenden Ausschnitte automatisch mit unserem ungeschönten Alltag, was zu Unruhe oder FOMO (Angst, etwas zu verpassen) führen kann.',
          },
          {
            type: 'fact',
            content:
              'Aktiver Austausch mit echten Freundinnen und Freunden stärkt oft die Verbundenheit, während langes passives Scrollen häufiger mit Müdigkeit und Vergleichsdruck zusammenhängt.',
          },
          { type: 'heading', content: 'Bewusste Pausen als Reset' },
          {
            type: 'text',
            content:
              'Schon ein fester Abend ohne Push-Mitteilungen senkt das Gefühl, ständig reagieren zu müssen, und gibt dem Nervensystem Raum zur Erholung.',
          },
          {
            type: 'example',
            content:
              'Wenn du nach einer Pause merkst, wer dir wirklich wichtig ist, reicht oft eine direkte Nachricht statt 40 Minuten Feed.',
          },
        ],
        quiz: [
          {
            question: 'Welche Art der Nutzung tut dem Wohlbefinden meist eher gut?',
            options: [
              'Stundenlanges passives Vergleichen fremder Highlight-Profile',
              'Gezielter, aktiver Austausch mit Menschen aus dem eigenen Umfeld',
              'Push-Benachrichtigungen rund um die Uhr aktiv lassen',
            ],
            correct: 1,
            explanation: 'Direkte Kommunikation stiftet Nähe, während passives Dauerscrollen häufig Vergleichsdruck erzeugt.',
          },
          {
            question: 'Was beschreibt der Begriff FOMO?',
            options: [
              'Die Angst, online etwas Wichtiges zu verpassen',
              'Eine Methode zum schnellen Einschlafen',
              'Eine spezielle Kamera-Einstellung',
            ],
            correct: 0,
            explanation: 'FOMO steht für Fear of Missing Out – das drängende Gefühl, ständig auf dem Laufenden bleiben zu müssen.',
          },
        ],
      },
      {
        id: 'selbstwert',
        title: 'Körperbild, Filter & realer Selbstwert',
        tag: 'Selbstbild',
        readTime: '4 Min.',
        summary: 'Warum digitale Perfektion verzerrt ist und wie du deinen eigenen Wert unabhängig von Likes stärkst.',
        content: [
          { type: 'heading', content: 'Algorithmische Schönheitsnormen' },
          {
            type: 'text',
            content:
              'Retusche, Beauty-Filter und ideales Licht lassen künstliche Standards wie den Durchschnitt wirken. Je öfter man solche Bilder sieht, desto stärker verschiebt sich das innere Maß für „normal“.',
          },
          {
            type: 'fact',
            content:
              'Wenn du Accounts entfolgst, die regelmäßig Unsicherheit auslösen, verbessert sich das eigene Wohlbefinden laut Medienpsychologie oft schon innerhalb weniger Tage.',
          },
          { type: 'heading', content: 'Selbstwert abseits von Zahlen' },
          {
            type: 'text',
            content:
              'Likes messen kurzfristige Aufmerksamkeit des Algorithmus, nicht den Wert eines Menschen. Echte Stärken zeigen sich in Beziehungen, Neugier, Humor und Hilfsbereitschaft.',
          },
          {
            type: 'example',
            content:
              'Räume dein Abo-Verzeichnis einmal im Monat auf: Alles, was Druck statt Inspiration auslöst, darf gehen.',
          },
        ],
        quiz: [
          {
            question: 'Warum verzerren Filter im Feed oft die Selbstwahrnehmung?',
            options: [
              'Weil stark bearbeitete Bilder mit der Zeit wie der normale Alltag wirken',
              'Weil Smartphones nur Schwarz-Weiß anzeigen',
              'Weil Likes automatisch gelöscht werden',
            ],
            correct: 0,
            explanation: 'Häufige Konfrontation mit perfektionierten Bildern verschiebt unbemerkt den eigenen Vergleichsmaßstab.',
          },
          {
            question: 'Was hilft direkt gegen ungesunden Vergleichsdruck im Feed?',
            options: [
              'Noch häufiger fremde Profile prüfen',
              'Accounts stummschalten oder entfolgen, die schlechte Gefühle auslösen',
              'Die Bildschirmhelligkeit auf Maximum stellen',
            ],
            correct: 1,
            explanation: 'Den eigenen Feed aktiv zu kuratieren schützt das Selbstbild unmittelbar.',
          },
        ],
      },
      {
        id: 'schlaf',
        title: 'Blaues Licht, Erregung & tiefer Schlaf',
        tag: 'Gesundheit',
        readTime: '4 Min.',
        summary: 'Was spätes Scrollen mit Melatonin macht und wie eine 30-Minuten-Abendgrenze den Morgen verändert.',
        content: [
          { type: 'heading', content: 'Nicht nur das Licht hält wach' },
          {
            type: 'text',
            content:
              'Helles, bläuliches Bildschirmlicht signalisiert der inneren Uhr Tageslicht und dämpft die Ausschüttung von Melatonin. Mindestens genauso stark wirkt jedoch der Inhalt selbst: Emotionale Posts und schnelle Clips halten das Gehirn im Alarmmodus.',
          },
          {
            type: 'fact',
            content:
              'Eine konstante Offline-Zeit von 30 bis 45 Minuten vor dem Schlafen erleichtert das Einschlafen messbar stärker als ein reiner Nachtmodus bei weitergelaufenem Scrollen.',
          },
          { type: 'heading', content: 'Der Trick mit der Ladestation' },
          {
            type: 'text',
            content:
              'Wenn das Smartphone außerhalb der Reichweite vom Bett lädt, fällt der Griff im Halbschlaf oder direkt beim Aufwachen weg.',
          },
          {
            type: 'example',
            content:
              'Ersetze den letzten Feed-Durchgang durch zehn Seiten Buch, ruhige Musik oder unsere 4-7-8-Atemübung.',
          },
        ],
        quiz: [
          {
            question: 'Warum reicht ein Blaulichtfilter allein oft nicht für guten Schlaf?',
            options: [
              'Weil emotionale Inhalte und schnelle Reize das Gehirn weiter aktivieren',
              'Weil er den Akku schneller leert',
              'Weil Wecker dann nicht mehr klingeln',
            ],
            correct: 0,
            explanation: 'Neben Licht spielt vor allem die mentale Aktivierung durch Nachrichten, Diskussionen und Clips eine große Rolle.',
          },
          {
            question: 'Welche einfache Gewohnheit hilft morgens und abends sofort?',
            options: [
              'Das Handy direkt unter das Kopfkissen legen',
              'Das Handy über Nacht außerhalb der Bettreichweite laden',
              'Kurz vor dem Schlafen Streitkommentare lesen',
            ],
            correct: 1,
            explanation: 'Räumliche Distanz verhindert automatisches Scrollen spät nachts und sofort nach dem Aufwachen.',
          },
        ],
      },
      {
        id: 'algorithmen',
        title: 'Wie Empfehlungs-Algorithmen arbeiten',
        tag: 'Medienkompetenz',
        readTime: '5 Min.',
        summary: 'Verweildauer, Wiederschau-Raten und warum starke Emotionen mehr Reichweite bekommen als Nuancen.',
        content: [
          { type: 'heading', content: 'Währung Verweildauer' },
          {
            type: 'text',
            content:
              'Ein Algorithmus hat keine Meinung darüber, was dir guttut. Er misst sekundengenau, wie lange dein Daumen pausiert, ob du einen Clip zweimal ansiehst oder kommentierst – und liefert mehr vom selben Muster.',
          },
          {
            type: 'fact',
            content:
              'Inhalte, die Empörung, Staunen oder Sorge auslösen, halten Menschen oft länger fest als ruhige Erklärungen. Deshalb werden extreme Clips häufiger ausgespielt.',
          },
          { type: 'heading', content: 'Algorithmus bewusst trainieren' },
          {
            type: 'text',
            content:
              'Wenn du konsequent „Kein Interesse“ nutzt, Suchbegriffe zurücksetzt und ruhige Themen bevorzugst, passt sich dein Feed innerhalb weniger Tage spürbar an.',
          },
          {
            type: 'example',
            content:
              'Schau einen nervigen Aufreger-Clip nicht bis zum Ende, um dich zu ärgern – genau dieses Zuende-Schauen wertet der Algorithmus als Interesse.',
          },
        ],
        quiz: [
          {
            question: 'Worauf optimieren Empfehlungs-Algorithmen sozialer Plattformen vor allem?',
            options: [
              'Möglichst lange Verweildauer und Interaktionen',
              'Deine maximale Schlafdauer',
              'Möglichst wenig Bildschirmzeit am Tag',
            ],
            correct: 0,
            explanation: 'Algorithmen maximieren Aufmerksamkeit und Interaktionen, unabhängig davon, wie du dich danach fühlst.',
          },
          {
            question: 'Was signalisiert dem Algorithmus Interesse, selbst wenn dir ein Video nicht gefällt?',
            options: [
              'Schnell weiterscrollen und „Kein Interesse“ antippen',
              'Das Video bis zum Ende anschauen und lange in den Kommentaren bleiben',
              'Die App schließen',
            ],
            correct: 1,
            explanation: 'Lange Verweildauer und Kommentare zählen als starke positive Signale für mehr ähnliche Inhalte.',
          },
        ],
      },
      {
        id: 'positives',
        title: 'Gesunde digitale Routinen aufbauen',
        tag: 'Praxis',
        readTime: '4 Min.',
        summary: 'Social Media bewusst als Werkzeug für Kreativität und Kontakt nutzen statt aus Reflex.',
        content: [
          { type: 'heading', content: 'Werkzeug statt Zeitfresser' },
          {
            type: 'text',
            content:
              'Verzicht muss nicht alles bedeuten. Entscheidend ist der Unterschied zwischen bewusster Nutzung mit Ziel (lernen, schreiben, teilen) und reflexartigem Scrollen bei Müdigkeit.',
          },
          {
            type: 'fact',
            content:
              'Wer vor dem Öffnen einer App kurz benennt „Was genau suche ich hier?“, halbiert unbewusste Endlos-Sitzungen häufig ohne strenges Verbot.',
          },
          { type: 'heading', content: 'Graustufen & feste Zeitfenster' },
          {
            type: 'text',
            content:
              'Kleine Hürden wie Graustufen am Abend, benannte Fokusblöcke oder Benachrichtigungen nur für echte Menschen geben dir die Steuerung zurück.',
          },
          {
            type: 'example',
            content:
              'Nutze Social Media wie einen Werkstattbesuch: Mit Plan rein, Inspirierendes mitnehmen, mit klarem Abschluss wieder raus.',
          },
        ],
        quiz: [
          {
            question: 'Welche Frage vor dem Öffnen einer App reduziert unbewusstes Scrollen besonders effektiv?',
            options: [
              '„Wie viele Akkupunkte habe ich noch?“',
              '„Was genau möchte ich hier gerade erledigen oder sehen?“',
              '„Wer ist heute online?“',
            ],
            correct: 1,
            explanation: 'Eine kurze Absicht unterbricht den Automatismus und stärkt bewusste Nutzung.',
          },
          {
            question: 'Wie wirken Graustufen auf dem Smartphone oft auf die Nutzung?',
            options: [
              'Sie senken visuelle Reizüberflutung und machen Endlos-Feeds weniger magnetisch',
              'Sie verdoppeln die Internetgeschwindigkeit',
              'Sie löschen gespeicherte Fotos',
            ],
            correct: 0,
            explanation: 'Ohne grelle Signalfarben verliert der Feed viel von seinem automatischen Sog.',
          },
        ],
      },
    ],
  },
  ru: {
    ui: {
      readTab: 'Читать урок',
      quizTab: 'Проверка знаний',
      factLabel: 'Факт-чек',
      exampleLabel: 'Пример из жизни',
      explanationLabel: 'Пояснение:',
      checkAnswersBtn: 'Проверить ответы',
      quizDoneTitle: 'Тест пройден!',
      quizPerfectDesc: 'Отлично! Вы ответили на все вопросы правильно с первого раза.',
      quizGoodDesc: 'Хорошая работа! Просмотрите пояснения к вопросам выше.',
      backToAllBtn: 'Ко всем урокам',
      completedBadge: 'Пройдено',
      openLessonBtn: 'Открыть урок',
      reviewLessonBtn: 'Повторить',
      quizCountSuffix: 'вопроса(-ов)',
      progressCardLabel: 'Уроков пройдено',
      progressTitle: 'Прогресс',
      learningProgressTitle: 'Прогресс обучения',
      passedBadge: 'Пройдено',
      completedWord: 'пройдено',
      ofWord: 'из',
      quizCtaTitle: 'Урок понятен? Проверьте свои знания!',
      questionLabel: 'Вопрос',
      correctLabel: 'Верно',
      almostRightLabel: 'Не совсем',
    },
    lessons: [
      {
        id: 'gehirn',
        title: 'Что происходит в мозге во время скроллинга?',
        tag: 'Нейробиология',
        readTime: '4 мин.',
        summary: 'Почему короткие ролики и бесконечная лента перегружают внимание и утомляют префронтальную кору.',
        content: [
          { type: 'heading', content: 'Быстрые стимулы против глубокого мышления' },
          {
            type: 'text',
            content:
              'При быстром пролистывании мозг каждую секунду переключается между новыми темами, эмоциями и лицами. Постоянная смена контекста забирает много энергии у префронтальной коры — области, отвечающей за планирование, самоконтроль и спокойную концентрацию.',
          },
          {
            type: 'fact',
            content:
              'Исследования переключения внимания показывают: после серии микро-отвлечений мозгу требуется заметно больше времени, чтобы снова войти в глубокое чтение или учёбу.',
          },
          { type: 'heading', content: 'Почему так трудно остановиться' },
          {
            type: 'text',
            content:
              'Платформы убирают естественные сигналы остановки вроде конца страницы. Когда финала не видно, мозг реагирует на следующий визуальный импульс вместо осознанного выбора.',
          },
          {
            type: 'example',
            content:
              'Вы открываете телефон только чтобы ответить на одно сообщение, смахиваете ещё один ролик и замечаете только через 25 минут, что перерыв давно закончился.',
          },
        ],
        quiz: [
          {
            question: 'Какая область мозга сильнее всего устаёт от постоянной смены стимулов при скроллинге?',
            options: [
              'Префронтальная кора (отвечает за фокус и импульс-контроль)',
              'Мозжечок (отвечает только за равновесие)',
              'Зрительный нерв полностью отключается',
            ],
            correct: 0,
            explanation: 'Префронтальная кора управляет вниманием и решениями, поэтому частая смена контекста быстро её истощает.',
          },
          {
            question: 'Что мешает вовремя закрыть бесконечную ленту?',
            options: [
              'Слишком крупный шрифт',
              'Отсутствие естественных стоп-сигналов, таких как конец страницы',
              'Недостаток цветов на экране',
            ],
            correct: 1,
            explanation: 'Бесконечная подгрузка убирает естественную паузу, в которой человек обычно решает остановиться.',
          },
        ],
      },
      {
        id: 'dopamin',
        title: 'Дофаминовая петля и непредсказуемая награда',
        tag: 'Психология',
        readTime: '4 мин.',
        summary: 'Почему неизвестность при обновлении ленты притягивает сильнее, чем гарантированный контент.',
        content: [
          { type: 'heading', content: 'Предвкушение вместо насыщения' },
          {
            type: 'text',
            content:
              'Дофамин часто ошибочно называют гормоном удовольствия. На самом деле это прежде всего нейромедиатор поиска и ожидания: его уровень растёт, когда мы надеемся на возможную, но не гарантированную награду.',
          },
          {
            type: 'fact',
            content:
              'В психологии это называют переменным подкреплением: именно потому что не каждый пост интересен, любопытство перед следующим взмахом пальца остаётся высоким.',
          },
          { type: 'heading', content: 'Обновление ленты как автоматическая привычка' },
          {
            type: 'text',
            content:
              'Скука или лёгкий стресс становятся триггером, рука тянется к смартфону на автопилоте, а редкий удачный клип закрепляет цикл.',
          },
          {
            type: 'example',
            content:
              'Вы закрываете приложение, откладываете телефон и через три минуты машинально открываете то же самое приложение, хотя ничего срочного не ждали.',
          },
        ],
        quiz: [
          {
            question: 'В какой момент при использовании ленты выделяется особенно много дофамина?',
            options: [
              'Во время долгого спокойного размышления без раздражителей',
              'В ожидании непредсказуемо интересного следующего поста',
              'Только когда телефон полностью выключен',
            ],
            correct: 1,
            explanation: 'Дофамин усиливает именно предвкушение и поиск следующего удачного стимула.',
          },
          {
            question: 'Как в психологии называют нерегулярные, неожиданные награды в ленте?',
            options: ['Переменное подкрепление', 'Термическое насыщение', 'Оптическая аккомодация'],
            correct: 0,
            explanation: 'Переменное подкрепление удерживает внимание, так как следующий ролик может оказаться особенно интересным.',
          },
        ],
      },
      {
        id: 'psychische-gesundheit',
        title: 'Ментальный баланс, FOMO и сравнения',
        tag: 'Самочувствие',
        readTime: '5 мин.',
        summary: 'Как постоянная доступность и чужие витрины жизни влияют на спокойствие и как вернуть опору.',
        content: [
          { type: 'heading', content: 'Чужая витрина против обычного дня' },
          {
            type: 'text',
            content:
              'В ленте мы видим в основном отобранные яркие моменты других людей. Мозг автоматически сравнивает их с нашим обычным, неидеальным днём, что усиливает тревожность и FOMO (страх упустить что-то важное).',
          },
          {
            type: 'fact',
            content:
              'Живое общение с близкими в переписке чаще укрепляет чувство связи, тогда как долгое пассивное пролистывание чаще связано с усталостью и давлением сравнений.',
          },
          { type: 'heading', content: 'Осознанные паузы как перезагрузка' },
          {
            type: 'text',
            content:
              'Даже один спокойный вечер без уведомлений снижает ощущение, что нужно реагировать мгновенно, и даёт нервной системе восстановиться.',
          },
          {
            type: 'example',
            content:
              'Если после паузы вы чувствуете, кто вам по-настоящему близок, часто достаточно одного личного сообщения вместо 40 минут в ленте.',
          },
        ],
        quiz: [
          {
            question: 'Какой формат использования обычно лучше сказывается на самочувствии?',
            options: [
              'Многочасовое пассивное сравнение с чужими профилями',
              'Целенаправленное живое общение с реальными знакомыми и друзьями',
              'Круглосуточно включённые все уведомления',
            ],
            correct: 1,
            explanation: 'Прямое общение даёт близость, а пассивный бесконечный скроллинг чаще вызывает усталость.',
          },
          {
            question: 'Что означает термин FOMO?',
            options: [
              'Страх упустить что-то важное в сети',
              'Способ быстрого засыпания',
              'Настройка камеры смартфона',
            ],
            correct: 0,
            explanation: 'FOMO (Fear of Missing Out) — тревожное ощущение, что без постоянной проверки ленты вы что-то пропустите.',
          },
        ],
      },
      {
        id: 'selbstwert',
        title: 'Образ тела, фильтры и реальная самооценка',
        tag: 'Самовосприятие',
        readTime: '4 мин.',
        summary: 'Почему цифровая идеальность искажена и как опираться на собственную ценность вне лайков.',
        content: [
          { type: 'heading', content: 'Алгоритмические стандарты внешности' },
          {
            type: 'text',
            content:
              'Ретушь, бьюти-фильтры и студийный свет создают иллюзию, будто так выглядит обычный человек. Чем чаще вы видите такие фото, тем сильнее смещается внутреннее представление о норме.',
          },
          {
            type: 'fact',
            content:
              'По данным медиапсихологии, отписка от аккаунтов, которые вызывают неуверенность, способна заметно улучшить настроение уже за несколько дней.',
          },
          { type: 'heading', content: 'Ценность вне счётчиков' },
          {
            type: 'text',
            content:
              'Лайки отражают реакцию алгоритма и моментальный охват, а не ценность человека. Настоящие качества видны в дружбе, заботе, юморе и интересе к жизни.',
          },
          {
            type: 'example',
            content:
              'Раз в месяц пересматривайте подписки: всё, что вызывает давление вместо вдохновения, можно смело скрыть.',
          },
        ],
        quiz: [
          {
            question: 'Почему фильтры в ленте часто искажают самовосприятие?',
            options: [
              'Потому что обработанные снимки со временем начинают восприниматься как обычная норма',
              'Потому что экраны показывают только чёрно-белое фото',
              'Потому что лайки автоматически исчезают',
            ],
            correct: 0,
            explanation: 'Частый просмотр отредактированных образов незаметно меняет внутреннюю шкалу сравнения.',
          },
          {
            question: 'Что быстрее всего снижает нездоровое давление сравнений в ленте?',
            options: [
              'Ещё чаще просматривать чужие профили',
              'Отписаться или скрыть аккаунты, вызывающие неприятные чувства',
              'Выкрутить яркость экрана на максимум',
            ],
            correct: 1,
            explanation: 'Осознанная очистка подписок сразу защищает эмоциональное состояние.',
          },
        ],
      },
      {
        id: 'schlaf',
        title: 'Синий свет, возбуждение и глубокий сон',
        tag: 'Здоровье',
        readTime: '4 мин.',
        summary: 'Как поздний скроллинг мешает мелатонину и зачем нужна граница за 30 минут до сна.',
        content: [
          { type: 'heading', content: 'Бодрит не только свет экрана' },
          {
            type: 'text',
            content:
              'Яркий голубоватый свет подсказывает внутренним часам, что ещё день, и тормозит выработку мелатонина. Но не меньше мешает сам поток контента: эмоциональные новости и быстрые ролики держат мозг в режиме тревожной готовности.',
          },
          {
            type: 'fact',
            content:
              'Спокойные 30–45 минут без экрана перед сном улучшают засыпание заметнее, чем включённый ночной фильтр при продолжающемся скроллинге.',
          },
          { type: 'heading', content: 'Правило зарядки вне кровати' },
          {
            type: 'text',
            content:
              'Если смартфон заряжается на расстоянии вытянутой руки подальше от кровати, исчезает привычка листать ленту в полусне и сразу после пробуждения.',
          },
          {
            type: 'example',
            content:
              'Замените последний заход в ленту десятью страницами книги, спокойной музыкой или нашим дыханием 4-7-8.',
          },
        ],
        quiz: [
          {
            question: 'Почему одного фильтра синего света часто недостаточно для крепкого сна?',
            options: [
              'Потому что эмоциональный контент и быстрая смена стимулов продолжают будоражить мозг',
              'Потому что он быстрее разряжает батарею',
              'Потому что после него не срабатывает будильник',
            ],
            correct: 0,
            explanation: 'Мозгу нужно не только меньше света, но и эмоциональное замедление перед сном.',
          },
          {
            question: 'Какая простая привычка помогает и вечером, и утром?',
            options: [
              'Класть телефон прямо под подушку',
              'Заряжать телефон на ночь подальше от кровати',
              'Читать споры в комментариях перед сном',
            ],
            correct: 1,
            explanation: 'Физическая дистанция ломает автоматический утренний и ночной скроллинг.',
          },
        ],
      },
      {
        id: 'algorithmen',
        title: 'Как работают алгоритмы рекомендаций',
        tag: 'Медиаграмотность',
        readTime: '5 мин.',
        summary: 'Время удержания, досмотры и почему сильные эмоции получают больше охвата, чем спокойные нюансы.',
        content: [
          { type: 'heading', content: 'Главная валюта — время удержания' },
          {
            type: 'text',
            content:
              'У алгоритма нет цели сделать вам лучше. Он с точностью до доли секунды фиксирует, где замедлился ваш палец, пересмотрели ли вы ролик или открыли комментарии — и подбирает ещё больше похожего.',
          },
          {
            type: 'fact',
            content:
              'Посты, вызывающие возмущение, шок или тревогу, удерживают внимание дольше спокойных разборов, поэтому экстремальные ролики чаще попадают в рекомендации.',
          },
          { type: 'heading', content: 'Осознанная настройка своей ленты' },
          {
            type: 'text',
            content:
              'Если последовательно нажимать «Не интересно», очищать историю поиска и задерживаться только на спокойных полезных темах, лента перестраивается за несколько дней.',
          },
          {
            type: 'example',
            content:
              'Не досматривайте раздражающий провокационный клип до конца ради возмущения — именно досмотр алгоритм засчитывает как сильный интерес.',
          },
        ],
        quiz: [
          {
            question: 'Что именно стремятся максимизировать алгоритмы рекомендаций?',
            options: [
              'Максимальное время в приложении и вовлечённость',
              'Вашу продолжительность глубокого сна',
              'Минимальное экранное время за день',
            ],
            correct: 0,
            explanation: 'Алгоритмы оптимизируют удержание внимания и клики независимо от вашего настроения после сессии.',
          },
          {
            question: 'Что подаёт алгоритму сигнал интереса, даже если видео вам неприятно?',
            options: [
              'Быстро пролистнуть и нажать «Не интересно»',
              'Досмотреть видео до конца и долго читать комментарии',
              'Закрыть приложение',
            ],
            correct: 1,
            explanation: 'Длительный просмотр и заход в комментарии читаются системой как высокий интерес.',
          },
        ],
      },
      {
        id: 'positives',
        title: 'Как выстроить здоровые цифровые привычки',
        tag: 'Практика',
        readTime: '4 мин.',
        summary: 'Использовать соцсети как инструмент для общения и творчества вместо рефлекторного побега от скуки.',
        content: [
          { type: 'heading', content: 'Инструмент вместо пожирателя времени' },
          {
            type: 'text',
            content:
              'Не обязательно отказываться от всего полностью. Главное отличие — между осознанным визитом с понятной целью (написать, узнать, создать) и автоматическим листанием от усталости.',
          },
          {
            type: 'fact',
            content:
              'Если перед открытием приложения коротко сформулировать про себя «Зачем я сейчас сюда захожу?», бессознательные сессии нередко сокращаются вдвое.',
          },
          { type: 'heading', content: 'Оттенки серого и временные окна' },
          {
            type: 'text',
            content:
              'Небольшие барьеры — чёрно-белый режим вечером, блоки фокуса и уведомления только от живых людей — возвращают вам контроль над вниманием.',
          },
          {
            type: 'example',
            content:
              'Заходите в соцсети как в мастерскую: с конкретной задачей, заберите полезное и выходите с ощущением завершённости.',
          },
        ],
        quiz: [
          {
            question: 'Какой вопрос перед открытием приложения лучше всего снижает автоматический скроллинг?',
            options: [
              '«Сколько процентов заряда осталось?»',
              '«Что именно я хочу сейчас здесь сделать или посмотреть?»',
              '«Кто сейчас онлайн?»',
            ],
            correct: 1,
            explanation: 'Ясное намерение прерывает автопилот и возвращает осознанность.',
          },
          {
            question: 'Как обычно влияет чёрно-белый режим экрана на тягу к скроллингу?',
            options: [
              'Снижает визуальную перегрузку и делает бесконечную ленту менее притягательной',
              'Ускоряет интернет в два раза',
              'Удаляет сохранённые фотографии',
            ],
            correct: 0,
            explanation: 'Без ярких сигнальных цветов интерфейс теряет часть своего искусственного притяжения.',
          },
        ],
      },
    ],
  },
  uk: {
    ui: {
      readTab: 'Читати урок',
      quizTab: 'Перевірка знань',
      factLabel: 'Факт-чек',
      exampleLabel: 'Приклад із життя',
      explanationLabel: 'Пояснення:',
      checkAnswersBtn: 'Перевірити відповіді',
      quizDoneTitle: 'Тест завершено!',
      quizPerfectDesc: 'Чудово! Ви відповіли правильно на всі запитання з першої спроби.',
      quizGoodDesc: 'Гарна робота! Перегляньте пояснення до запитань вище.',
      backToAllBtn: 'До всіх уроків',
      completedBadge: 'Пройдено',
      openLessonBtn: 'Відкрити урок',
      reviewLessonBtn: 'Переглянути знову',
      quizCountSuffix: 'запитань',
      progressCardLabel: 'Уроків пройдено',
      progressTitle: 'Прогрес',
      learningProgressTitle: 'Прогрес навчання',
      passedBadge: 'Пройдено',
      completedWord: 'пройдено',
      ofWord: 'з',
      quizCtaTitle: 'Урок зрозумілий? Перевірте свої знання!',
      questionLabel: 'Запитання',
      correctLabel: 'Правильно',
      almostRightLabel: 'Не зовсім',
    },
    lessons: [
      {
        id: 'gehirn',
        title: 'Що відбувається в мозку під час скролінгу?',
        tag: 'Нейробіологія',
        readTime: '4 хв.',
        summary: 'Чому короткі відео та нескінченні стрічки змінюють концентрацію і втомлюють префронтальну кору.',
        content: [
          { type: 'heading', content: 'Швидкі стимули проти глибокого мислення' },
          {
            type: 'text',
            content:
              'Під час швидкого гортання мозок щосекунди перемикається між новими темами, емоціями й обличчями. Постійна зміна контексту виснажує префронтальну кору — зону, що відповідає за планування, самоконтроль і спокійний фокус.',
          },
          {
            type: 'fact',
            content:
              'Дослідження перемикання уваги показують: після серії коротких відволікань мозку потрібно помітно більше часу, щоб повернутися до глибокого читання або навчання.',
          },
          { type: 'heading', content: 'Чому буває складно зупинитися' },
          {
            type: 'text',
            content:
              'Платформи прибирають природні сигнали зупинки, як-от кінець сторінки. Коли межі не видно, мозок реагує на наступний візуальний імпульс замість свідомого рішення.',
          },
          {
            type: 'example',
            content:
              'Ви берете телефон лише відповісти на одне повідомлення, гортаєте ще один кліп і лише за 25 хвилин помічаєте, що перерва давно минула.',
          },
        ],
        quiz: [
          {
            question: 'Яка ділянка мозку найбільше втомлюється від частих змін стимулів у стрічці?',
            options: [
              'Префронтальна кора (відповідає за увагу та контроль імпульсів)',
              'Мозочок (відповідає лише за рівновагу)',
              'Зоровий нерв повністю вимикається',
            ],
            correct: 0,
            explanation: 'Префронтальна кора керує увагою та вибором, тому часте перемикання швидко її виснажує.',
          },
          {
            question: 'Що ускладнює своєчасну зупинку в нескінченній стрічці?',
            options: [
              'Занадто великий шрифт',
              'Відсутність природних стоп-сигналів, як кінець сторінки',
              'Нестача кольорів на екрані',
            ],
            correct: 1,
            explanation: 'Нескінченне підвантаження прибирає природну паузу для рішення зупинитися.',
          },
        ],
      },
      {
        id: 'dopamin',
        title: 'Дофамінова петля та непередбачувана винагорода',
        tag: 'Психологія',
        readTime: '4 хв.',
        summary: 'Чому невизначеність під час оновлення стрічки приваблює сильніше за гарантований результат.',
        content: [
          { type: 'heading', content: 'Передчуття замість насичення' },
          {
            type: 'text',
            content:
              'Дофамін часто помилково вважають гормоном задоволення. Насправді це передусім медіатор пошуку й очікування: він зростає, коли ми сподіваємося на можливу, але непевну винагороду.',
          },
          {
            type: 'fact',
            content:
              'У поведінковій психології це зветься змінним підкріпленням: саме тому, що не кожен допис цікавий, цікавість до наступного свайпу залишається високою.',
          },
          { type: 'heading', content: 'Оновлення стрічки як цикл звички' },
          {
            type: 'text',
            content:
              'Нудьга чи легкий стрес стають поштовхом, рука сама тягнеться до смартфона, а випадковий яскравий кліп закріплює автоматизм.',
          },
          {
            type: 'example',
            content:
              'Ви закриваєте застосунок, кладете телефон і вже за три хвилини знову відкриваєте його без конкретної потреби.',
          },
        ],
        quiz: [
          {
            question: 'Коли під час користування стрічкою дофамін виділяється особливо активно?',
            options: [
              'Під час тихих роздумів без зовнішніх стимулів',
              'У передчутті непередбачувано цікавого наступного ролика',
              'Лише коли телефон вимкнений',
            ],
            correct: 1,
            explanation: 'Дофамін підживлює саме очікування і пошук наступної несподіваної знахідки.',
          },
          {
            question: 'Як у психології називають нерівномірні, несподівані влучання у стрічці?',
            options: ['Змінне підкріплення', 'Термічне насичення', 'Оптична акомодація'],
            correct: 0,
            explanation: 'Змінне підкріплення підтримує інтерес, бо наступний пост може бути особливо вдалим.',
          },
        ],
      },
      {
        id: 'psychische-gesundheit',
        title: 'Ментальний баланс, FOMO та соціальні порівняння',
        tag: 'Самопочуття',
        readTime: '5 хв.',
        summary: 'Як постійна доступність і чужі найкращі моменти впливають на спокій та як повернути рівновагу.',
        content: [
          { type: 'heading', content: 'Чужі хайлайти проти власних буднів' },
          {
            type: 'text',
            content:
              'У стрічці ми бачимо ретельно відібрані яскраві миті інших. Мозок автоматично зіставляє їх із нашими звичайними буднями, що породжує напругу або FOMO (страх щось пропустити).',
          },
          {
            type: 'fact',
            content:
              'Живе спілкування з близькими зміцнює зв’язок, тоді як довгий пасивний скролінг частіше пов’язаний із втомою та тиском порівнянь.',
          },
          { type: 'heading', content: 'Свідомі паузи для відновлення' },
          {
            type: 'text',
            content:
              'Навіть один вечір без сповіщень зменшує відчуття обов’язку відповідати миттєво й дає нервовій системі відпочити.',
          },
          {
            type: 'example',
            content:
              'Коли після перерви ви розумієте, хто вам справді важливий, достатньо одного прямого повідомлення замість 40 хвилин у стрічці.',
          },
        ],
        quiz: [
          {
            question: 'Який спосіб користування зазвичай краще підтримує самопочуття?',
            options: [
              'Тривале пасивне порівняння із чужими профілями',
              'Цілеспрямоване живе спілкування з людьми з власного життя',
              'Увімкнені сповіщення 24/7',
            ],
            correct: 1,
            explanation: 'Пряме спілкування створює близькість, тоді як пасивний перегляд виснажує.',
          },
          {
            question: 'Що означає поняття FOMO?',
            options: [
              'Страх пропустити щось важливе онлайн',
              'Техніка швидкого засинання',
              'Режим налаштування камери',
            ],
            correct: 0,
            explanation: 'FOMO (Fear of Missing Out) — тривожне прагнення постійно залишатися в курсі подій у мережі.',
          },
        ],
      },
      {
        id: 'selbstwert',
        title: 'Образ тіла, фільтри та реальна самоцінність',
        tag: 'Самооцінка',
        readTime: '4 хв.',
        summary: 'Чому цифрова досконалість викривлена і як зміцнювати власну цінність незалежно від лайків.',
        content: [
          { type: 'heading', content: 'Алгоритмічні стандарти краси' },
          {
            type: 'text',
            content:
              'Ретуш, фільтри й ідеальне світло роблять штучні образи схожими на звичайну норму. Що частіше ми бачимо такі фото, то сильніше зміщується внутрішній орієнтир.',
          },
          {
            type: 'fact',
            content:
              'Дослідження медіапсихології свідчать: відписка від акаунтів, які викликають сумніви в собі, помітно покращує настрій уже за кілька днів.',
          },
          { type: 'heading', content: 'Самоцінність поза цифрами' },
          {
            type: 'text',
            content:
              'Лайки вимірюють алгоритмічну увагу, а не цінність людини. Справжня опора проявляється у стосунках, цікавості, гуморі та підтримці.',
          },
          {
            type: 'example',
            content:
              'Раз на місяць переглядайте підписки: усе, що створює тиск замість натхнення, варто приховати.',
          },
        ],
        quiz: [
          {
            question: 'Чому фільтри у стрічці часто викривлюють сприйняття себе?',
            options: [
              'Бо сильно оброблені фото з часом сприймаються як звичайна реальність',
              'Бо смартфони показують лише чорно-біле зображення',
              'Бо лайки зникають самі по собі',
            ],
            correct: 0,
            explanation: 'Регулярний перегляд відретушованих кадрів непомітно змінює власні стандарти порівняння.',
          },
          {
            question: 'Що одразу зменшує нездоровий тиск порівнянь у стрічці?',
            options: [
              'Ще частіше перевіряти чужі профілі',
              'Вимкнути або відписатися від акаунтів, які погіршують настрій',
              'Підняти яскравість екрана до максимуму',
            ],
            correct: 1,
            explanation: 'Свідоме очищення стрічки миттєво захищає психологічний комфорт.',
          },
        ],
      },
      {
        id: 'schlaf',
        title: 'Синє світло, збудження та глибокий сон',
        tag: 'Здоров’я',
        readTime: '4 хв.',
        summary: 'Як пізній скролінг впливає на мелатонін і як правило 30 хвилин без екрана змінює ранок.',
        content: [
          { type: 'heading', content: 'Заважає не лише яскравість' },
          {
            type: 'text',
            content:
              'Холодне світло екрана подає внутрішньому годиннику сигнал дня й пригнічує мелатонін. Проте не менш сильно діє сам контент: емоційні дописи та швидкі кліпи тримають мозок у стані пильності.',
          },
          {
            type: 'fact',
            content:
              'Спокійні 30–45 хвилин без смартфона перед сном полегшують засинання значно краще, ніж нічний режим під час безперервного скролінгу.',
          },
          { type: 'heading', content: 'Простий трюк із зарядкою' },
          {
            type: 'text',
            content:
              'Коли телефон заряджається подалі від ліжка, зникає автоматичне гортання перед сном і відразу після пробудження.',
          },
          {
            type: 'example',
            content:
              'Замініть останній перегляд стрічки десятьма сторінками книжки, тихою музикою або диханням 4-7-8.',
          },
        ],
        quiz: [
          {
            question: 'Чому самого лише фільтра синього світла часто замало для доброго сну?',
            options: [
              'Бо емоційні теми й швидка зміна кадрів усе одно активізують мозок',
              'Бо він швидше розряджає батарею',
              'Бо будильник перестає дзвонити',
            ],
            correct: 0,
            explanation: 'Окрім зменшення світла, мозку потрібне емоційне заспокоєння.',
          },
          {
            question: 'Яка проста звичка покращує і вечір, і ранок?',
            options: [
              'Класти телефон під подушку',
              'Заряджати смартфон на ніч подалі від ліжка',
              'Читати суперечки в коментарях перед сном',
            ],
            correct: 1,
            explanation: 'Відстань до ліжка прибирає рефлекторне гортання вночі й зранку.',
          },
        ],
      },
      {
        id: 'algorithmen',
        title: 'Як працюють алгоритми рекомендацій',
        tag: 'Медіаграмотність',
        readTime: '5 хв.',
        summary: 'Час перегляду, повторні покази й чому сильні емоції поширюються швидше за спокійні пояснення.',
        content: [
          { type: 'heading', content: 'Головна валюта — утримання уваги' },
          {
            type: 'text',
            content:
              'Алгоритм не оцінює користь контенту. Він фіксує кожну секунду вашої паузи, повторний перегляд або відкриття коментарів — і підбирає більше схожих матеріалів.',
          },
          {
            type: 'fact',
            content:
              'Матеріали, що викликають обурення, подив чи тривогу, утримують людей довше за спокійні розбори, тому різкі відео частіше потрапляють у рекомендації.',
          },
          { type: 'heading', content: 'Як перенавчити стрічку' },
          {
            type: 'text',
            content:
              'Якщо послідовно натискати «Не цікавить», очищати пошук і обирати спокійні теми, стрічка помітно змінюється за кілька днів.',
          },
          {
            type: 'example',
            content:
              'Не додивляйтеся дратівливий провокаційний кліп до кінця — саме додивляння система розцінює як зацікавлення.',
          },
        ],
        quiz: [
          {
            question: 'На що передусім налаштовані алгоритми рекомендацій?',
            options: [
              'На максимальну тривалість перегляду та взаємодії',
              'На тривалість вашого глибокого сну',
              'На зменшення екранного часу',
            ],
            correct: 0,
            explanation: 'Алгоритми оптимізують утримання уваги незалежно від вашого настрою.',
          },
          {
            question: 'Що сигналізує алгоритму інтерес, навіть якщо відео вас дратує?',
            options: [
              'Швидко прогорнути й натиснути «Не цікавить»',
              'Додивитися до кінця й читати коментарі',
              'Закрити застосунок',
            ],
            correct: 1,
            explanation: 'Тривалий перегляд і коментарі алгоритм сприймає як високу залученість.',
          },
        ],
      },
      {
        id: 'positives',
        title: 'Формування здорових цифрових звичок',
        tag: 'Практика',
        readTime: '4 хв.',
        summary: 'Як користуватися соцмережами як інструментом для творчості й зв’язку, а не за інерцією.',
        content: [
          { type: 'heading', content: 'Інструмент замість поглинача часу' },
          {
            type: 'text',
            content:
              'Не потрібно відмовлятися від усього повністю. Головна різниця — між усвідомленим використанням із метою та рефлекторним гортанням від втоми.',
          },
          {
            type: 'fact',
            content:
              'Коротке запитання до себе перед відкриттям застосунку «Що саме я зараз шукаю?» часто скорочує несвідомий скролінг удвічі.',
          },
          { type: 'heading', content: 'Відтінки сірого та чіткі вікна' },
          {
            type: 'text',
            content:
              'Невеликі бар’єри — чорно-білий режим увечері, фокус-блоки та сповіщення лише від реальних людей — повертають контроль над часом.',
          },
          {
            type: 'example',
            content:
              'Ставтеся до соцмереж як до візиту в майстерню: зайшли з планом, узяли корисне й спокійно вийшли.',
          },
        ],
        quiz: [
          {
            question: 'Яке запитання перед запуском застосунку найкраще зменшує автоматичний скролінг?',
            options: [
              '«Скільки відсотків заряду залишилося?»',
              '«Що саме я хочу зараз тут зробити чи знайти?»',
              '«Хто зараз онлайн?»',
            ],
            correct: 1,
            explanation: 'Чіткий намір перериває автопілот і повертає усвідомленість.',
          },
          {
            question: 'Як зазвичай впливає чорно-білий режим на користування смартфоном?',
            options: [
              'Зменшує візуальне перевантаження та привабливість нескінченної стрічки',
              'Подвоює швидкість інтернету',
              'Видаляє збережені фото',
            ],
            correct: 0,
            explanation: 'Без яскравих кольорових тригерів стрічка втрачає значну частину свого потягу.',
          },
        ],
      },
    ],
  },
  ar: {
    ui: {
      readTab: 'قراءة الدرس',
      quizTab: 'اختبار المعرفة',
      factLabel: 'تحقق من الحقيقة',
      exampleLabel: 'مثال يومي',
      explanationLabel: 'التوضيح:',
      checkAnswersBtn: 'تحقق من الإجابات',
      quizDoneTitle: 'اكتمل الاختبار!',
      quizPerfectDesc: 'ممتاز! أجبت عن جميع الأسئلة بشكل صحيح من المحاولة الأولى.',
      quizGoodDesc: 'عمل رائع! راجع التوضيحات أسفل كل سؤال.',
      backToAllBtn: 'العودة إلى جميع الدروس',
      completedBadge: 'مكتمل',
      openLessonBtn: 'فتح الدرس',
      reviewLessonBtn: 'مراجعة الدرس',
      quizCountSuffix: 'أسئلة',
      progressCardLabel: 'دروس مكتملة',
      progressTitle: 'التقدم',
      learningProgressTitle: 'تقدم التعلم',
      passedBadge: 'تم الاجتياز',
      completedWord: 'مكتمل',
      ofWord: 'من',
      quizCtaTitle: 'هل فهمت الدرس؟ اختبر معلوماتك!',
      questionLabel: 'سؤال',
      correctLabel: 'صحيح',
      almostRightLabel: 'ليس تماماً',
    },
    lessons: [
      {
        id: 'gehirn',
        title: 'ماذا يحدث في الدماغ أثناء التمرير؟',
        tag: 'علم الأعصاب',
        readTime: '4 د.',
        summary: 'لماذا تُغيّر المقاطع القصيرة والتغذية اللانهائية مدى انتباهنا وتُرهق القشرة الأمام جبهية.',
        content: [
          { type: 'heading', content: 'محفزات سريعة مقابل تفكير عميق' },
          {
            type: 'text',
            content:
              'أثناء التمرير السريع ينتقل دماغك كل ثانية بين مواضيع ومشاعر ووجوه جديدة. يستهلك هذا التبديل المستمر طاقة كبيرة من القشرة الأمام جبهية، المسؤولة عن التخطيط وضبط الاندفاع والتركيز الهادئ.',
          },
          {
            type: 'fact',
            content:
              'تُظهر دراسات تبديل المهام أن الدماغ يحتاج بعد المقاطعات المتكررة إلى وقت أطول بوضوح للعودة إلى التعلم العميق أو القراءة الهادئة.',
          },
          { type: 'heading', content: 'لماذا يصعب التوقف أحياناً' },
          {
            type: 'text',
            content:
              'تزيل المنصات إشارات التوقف الطبيعية مثل نهاية الصفحة. وعندما يغيب الحد الواضح، يستجيب الدماغ للمحفز البصري التالي بدلاً من اتخاذ قرار واعٍ.',
          },
          {
            type: 'example',
            content:
              'تفتح هاتفك للرد على رسالة واحدة فقط، ثم تشاهد مقطعاً تلو الآخر لتكتشف بعد 25 دقيقة أن وقت الاستراحة قد انتهى.',
          },
        ],
        quiz: [
          {
            question: 'أي منطقة في الدماغ تُرهَق أكثر بتبديل المحفزات السريع أثناء التمرير؟',
            options: [
              'القشرة الأمام جبهية (المسؤولة عن التركيز وضبط الاندفاع)',
              'المخيخ (المسؤول فقط عن التوازن)',
              'يتوقف العصب البصري عن العمل تماماً',
            ],
            correct: 0,
            explanation: 'تتحكم القشرة الأمام جبهية في الانتباه والقرارات الواعية وتُرهق مع التبديل المتكرر.',
          },
          {
            question: 'ما الذي يجعل التوقف في الخلاصات اللانهائية صعباً؟',
            options: [
              'كبر حجم الخط',
              'غياب إشارات التوقف الطبيعية مثل نهاية الصفحة',
              'نقص الألوان على الشاشة',
            ],
            correct: 1,
            explanation: 'التحميل التلقائي المستمر يزيل لحظة التوقف الطبيعية للتفكير في التوقف.',
          },
        ],
      },
      {
        id: 'dopamin',
        title: 'حلقة الدوبامين والمكافأة غير المتوقعة',
        tag: 'علم النفس',
        readTime: '4 د.',
        summary: 'لماذا يجذبنا عدم اليقين عند تحديث الخلاصة أكثر من المحتوى المضمون.',
        content: [
          { type: 'heading', content: 'الترقّب بدلاً من الاكتفاء' },
          {
            type: 'text',
            content:
              'غالباً ما يُساء فهم الدوبامين على أنه هرمون السعادة فقط، لكنه في الواقع ناقل الدافع والترقب: يرتفع خاصة عندما نأمل في مكافأة محتملة لكنها غير مضمونة.',
          },
          {
            type: 'fact',
            content:
              'في علم النفس السلوكي يُعرف هذا بالتعزيز المتغير: لأن ليس كل منشور ممتعاً، يظل الفضول مرتفعاً تجاه التمريرة التالية.',
          },
          { type: 'heading', content: 'السحب للتحديث كحلقة عادة' },
          {
            type: 'text',
            content:
              'يعمل الملل أو التوتر الخفيف كمحفز، وامتداد اليد للهاتف كروتين، ومقطع مفاجئ كمكافأة، فتتحول الحركة إلى تلقائية.',
          },
          {
            type: 'example',
            content:
              'تغلق تطبيقاً وتضع الهاتف جانباً، ثم تعيد فتح التطبيق نفسه بعد ثلاث دقائق رغم عدم انتظار أي جديد.',
          },
        ],
        quiz: [
          {
            question: 'متى يفرز الدماغ قدراً أكبر من الدوبامين أثناء تصفح الخلاصة؟',
            options: [
              'أثناء التفكير الهادئ الطويل بلا مشتتات',
              'أثناء ترقّب مكافأة غير متوقعة في المنشور التالي',
              'فقط عند إطفاء الهاتف بالكامل',
            ],
            correct: 1,
            explanation: 'يدفع الدوبامين الترقب والبحث المستمر عن المحفز التالي المثير للاهتمام.',
          },
          {
            question: 'كيف يصف علم النفس المكافآت المفاجئة وغير المنتظمة في الخلاصة؟',
            options: ['التعزيز المتغير', 'التشبع الحراري', 'التكيف البصري'],
            correct: 0,
            explanation: 'يحافظ التعزيز المتغير على الفضول لأن المحتوى التالي قد يكون مفاجئاً وممتعاً.',
          },
        ],
      },
      {
        id: 'psychische-gesundheit',
        title: 'التوازن النفسي والخوف من الفوات والمقارنة',
        tag: 'الرفاهية',
        readTime: '5 د.',
        summary: 'كيف يؤثر التواجد الدائم وواجهات النجاح المنتقاة في الهدوء الداخلي وكيف تستعيد توازنك.',
        content: [
          { type: 'heading', content: 'أبرز اللحظات مقابل يومك العادي' },
          {
            type: 'text',
            content:
              'نرى في الخلاصات غالباً أفضل اللحظات المنتقاة للآخرين، ويقارن دماغنا تلك الصور المصقولة بيومنا العادي غير المثالي، ما يولّد القلق أو شعور الخوف من فوات الأحداث.',
          },
          {
            type: 'fact',
            content:
              'التواصل المباشر مع الأصدقاء يعزز الترابط غالباً، بينما يرتبط التمرير السلبي الطويل أكثر بالإرهاق وضغط المقارنة.',
          },
          { type: 'heading', content: 'فترات توقف واعية للاستعادة' },
          {
            type: 'text',
            content:
              'مساء واحد هادئ بلا إشعارات يقلل الشعور بضرورة الرد الفوري ويمنح جهازك العصبي مساحة للراحة.',
          },
          {
            type: 'example',
            content:
              'عندما تلاحظ بعد استراحة من هم الأشخاص المهمون حقاً، تكفي رسالة مباشرة بدلاً من 40 دقيقة في الخلاصة.',
          },
        ],
        quiz: [
          {
            question: 'أي نمط استخدام يدعم الرفاهية النفسية غالباً؟',
            options: [
              'المقارنة السلبية لساعات طويلة مع ملفات الآخرين',
              'التواصل المباشر والهادف مع أشخاص من محيطك الحقيقي',
              'إبقاء جميع الإشعارات مفعّلة طوال اليوم والليل',
            ],
            correct: 1,
            explanation: 'التواصل الحقيقي يبني القرب، بينما يرهق التمرير السلبي المستمر المزاج.',
          },
          {
            question: 'ماذا يعني مصطلح FOMO؟',
            options: [
              'الخوف من فوات شيء مهم عبر الإنترنت',
              'أسلوب للنوم السريع',
              'إعداد خاص للكاميرا',
            ],
            correct: 0,
            explanation: 'يعني الخوف من فوات الفرص أو الأخبار مما يدفع للتفقد المستمر.',
          },
        ],
      },
      {
        id: 'selbstwert',
        title: 'صورة الجسد والفلاتر وتقدير الذات الحقيقي',
        tag: 'صورة الذات',
        readTime: '4 د.',
        summary: 'لماذا تبدو المثالية الرقمية مشوهة وكيف تقوّي قيمتك بعيداً عن الإعجابات.',
        content: [
          { type: 'heading', content: 'معايير الجمال الخوارزمية' },
          {
            type: 'text',
            content:
              'التعديل الرقمي والفلاتر والإضاءة المثالية تجعل المعايير المصطنعة تبدو كأنها المتوسط الطبيعي، ومع كثرة التعرض لها يتغير مقياسنا الداخلي للوضع الطبيعي.',
          },
          {
            type: 'fact',
            content:
              'تُظهر أبحاث علم نفس الإعلام أن إلغاء متابعة الحسابات التي تثير عدم الأمان يحسّن المزاج غالباً خلال أيام قليلة.',
          },
          { type: 'heading', content: 'قيمة الذات بعيداً عن الأرقام' },
          {
            type: 'text',
            content:
              'تقيس الإعجابات انتباه الخوارزمية المؤقت لا قيمة الإنسان. وتظهر قوتك الحقيقية في العلاقات والفضول وروح الدعابة واللطف.',
          },
          {
            type: 'example',
            content:
              'رتّب قائمة متابعاتك مرة شهرياً: كل ما يسبّب لك ضغطاً بدلاً من الإلهام يمكنك إخفاؤه بهدوء.',
          },
        ],
        quiz: [
          {
            question: 'لماذا تشوّه الفلاتر في الخلاصة إدراك الذات غالباً؟',
            options: [
              'لأن الصور المعدّلة بكثرة تبدأ مع الوقت بالظهور كأنها الواقع العادي',
              'لأن الهواتف تعرض الصور بالأبيض والأسود فقط',
              'لأن الإعجابات تُحذف تلقائياً',
            ],
            correct: 0,
            explanation: 'التعرض المتكرر للصور المعدّلة يغيّر معايير المقارنة الداخلية دون وعي.',
          },
          {
            question: 'ما الذي يخفف فوراً ضغط المقارنة غير الصحي؟',
            options: [
              'تفقّد ملفات الآخرين بمعدل أكبر',
              'كتم أو إلغاء متابعة الحسابات التي تثير مشاعر سلبية',
              'رفع سطوع الشاشة إلى الحد الأقصى',
            ],
            correct: 1,
            explanation: 'تنظيم الخلاصة بوعي يحمي صورتك الذاتية مباشرة.',
          },
        ],
      },
      {
        id: 'schlaf',
        title: 'الضوء الأزرق والاستثارة والنوم العميق',
        tag: 'الصحة',
        readTime: '4 د.',
        summary: 'تأثير التمرير المتأخر على الميلاتونين وكيف تغيّر قاعدة 30 دقيقة قبل النوم صباحك.',
        content: [
          { type: 'heading', content: 'ليس الضوء وحده ما يبقيك مستيقظاً' },
          {
            type: 'text',
            content:
              'يُرسل ضوء الشاشة المائل للأزرق إشارة نهار إلى ساعتك البيولوجية ويقلل الميلاتونين. لكن المحتوى نفسه يؤثر بقدر مماثل: المنشورات العاطفية والمقاطع السريعة تبقي الدماغ في حالة تأهب.',
          },
          {
            type: 'fact',
            content:
              'فترة هادئة دون شاشات لمدة 30 إلى 45 دقيقة قبل النوم تسهل الاستغراق في النوم بوضوح أكبر من الاكتفاء بفلتر الضوء مع استمرار التمرير.',
          },
          { type: 'heading', content: 'حيلة شحن الهاتف بعيداً' },
          {
            type: 'text',
            content:
              'عند شحن الهاتف بعيداً عن متناول السرير، يختفي التصفح التلقائي ليلاً وفور الاستيقاظ.',
          },
          {
            type: 'example',
            content:
              'استبدل جولة الخلاصة الأخيرة بعشر صفحات من كتاب أو موسيقى هادئة أو تمرين التنفس 4-7-8.',
          },
        ],
        quiz: [
          {
            question: 'لماذا لا يكفي فلتر الضوء الأزرق وحده دائماً لنوم جيد؟',
            options: [
              'لأن المحتوى العاطفي والإيقاع السريع يواصلان تنشيط الدماغ',
              'لأنه يفرغ البطارية بسرعة أكبر',
              'لأن المنبه يتوقف عن الرنين',
            ],
            correct: 0,
            explanation: 'يحتاج الدماغ قبل النوم إلى تهدئة انفعالية وليس إلى خفض الضوء فقط.',
          },
          {
            question: 'ما العادة البسيطة التي تساعد صباحاً ومساءً مباشرة؟',
            options: [
              'وضع الهاتف تحت الوسادة',
              'شحن الهاتف ليلاً بعيداً عن متناول السرير',
              'قراءة التعليقات الجدلية قبل النوم',
            ],
            correct: 1,
            explanation: 'المسافة المكانية تمنع التمرير التلقائي ليلاً وعند الاستيقاظ.',
          },
        ],
      },
      {
        id: 'algorithmen',
        title: 'كيف تعمل خوارزميات التوصية',
        tag: 'الوعي الرقمي',
        readTime: '5 د.',
        summary: 'مدة البقاء ومعدلات إعادة المشاهدة ولماذا تحصد المشاعر القوية انتشاراً أوسع.',
        content: [
          { type: 'heading', content: 'العملة الأساسية هي وقت البقاء' },
          {
            type: 'text',
            content:
              'لا تملك الخوارزمية رأياً فيما يفيدك، بل تقيس بالثانية مدة توقف إصبعك وإعادة المشاهدة والتعليقات، ثم تعرض لك المزيد من النمط نفسه.',
          },
          {
            type: 'fact',
            content:
              'المحتوى الذي يثير الغضب أو الدهشة أو القلق يُبقي الناس لفترة أطول من الشروحات الهادئة، لذا تنتشر المقاطع الحادة بوتيرة أكبر.',
          },
          { type: 'heading', content: 'تدريب الخوارزمية بوعي' },
          {
            type: 'text',
            content:
              'عند استخدام خيار «غير مهتم» باستمرار ومسح البحث وتفضيل المواضيع الهادئة، تتغير خلاصتك بوضوح خلال أيام قليلة.',
          },
          {
            type: 'example',
            content:
              'لا تشاهد مقطعاً مستفزاً حتى نهايته بدافع الغضب، لأن إكمال المشاهدة يُحتسب كإشارة اهتمام قوية.',
          },
        ],
        quiz: [
          {
            question: 'ما الذي تسعى خوارزميات التوصية إلى تعظيمه بالدرجة الأولى؟',
            options: [
              'أطول مدة بقاء وتفاعل ممكنة',
              'مدة نومك العميق',
              'تقليل وقت الشاشة اليومي',
            ],
            correct: 0,
            explanation: 'تُحسّن الخوارزميات جذب الانتباه والتفاعل بغض النظر عن شعورك بعدها.',
          },
          {
            question: 'ما الذي يرسل للخوارزمية إشارة اهتمام حتى لو لم يعجبك الفيديو؟',
            options: [
              'التمرير السريع والضغط على «غير مهتم»',
              'مشاهدة الفيديو حتى النهاية والبقاء في التعليقات',
              'إغلاق التطبيق',
            ],
            correct: 1,
            explanation: 'طول المشاهدة وقراءة التعليقات تُسجّل كاهتمام مرتفع.',
          },
        ],
      },
      {
        id: 'positives',
        title: 'بناء عادات رقمية صحية',
        tag: 'تطبيق عملي',
        readTime: '4 د.',
        summary: 'استخدام وسائل التواصل كأداة للإبداع والتواصل بدلاً من التصفح التلقائي.',
        content: [
          { type: 'heading', content: 'أداة بدلاً من مستنزف للوقت' },
          {
            type: 'text',
            content:
              'لا يلزم الامتناع الكامل؛ الفارق الجوهري بين استخدام مقصود بهدف واضح وبين التمرير الانعكاسي عند التعب.',
          },
          {
            type: 'fact',
            content:
              'تحديد السؤال القصير قبل فتح التطبيق «ما الذي أبحث عنه الآن تحديداً؟» يقلص الجلسات غير الواعية إلى النصف غالباً.',
          },
          { type: 'heading', content: 'التدرج الرمادي وأوقات محددة' },
          {
            type: 'text',
            content:
              'حواجز بسيطة مثل وضع التدرج الرمادي مساءً وجلسات التركيز وإشعارات الأشخاص الحقيقيين فقط تعيد إليك زمام التحكم.',
          },
          {
            type: 'example',
            content:
              'ادخل التطبيق كما تدخل ورشة عمل: بخطة واضحة، خذ الفائدة واخرج بإغلاق واعٍ.',
          },
        ],
        quiz: [
          {
            question: 'أي سؤال قبل فتح التطبيق يقلل التمرير غير الواعي بفعالية؟',
            options: [
              '«كم نسبة البطارية المتبقية؟»',
              '«ما الذي أريد إنجازه أو رؤيته هنا الآن تحديداً؟»',
              '«من متصل حالياً؟»',
            ],
            correct: 1,
            explanation: 'النية المسبقة تقطع العادة التلقائية وتعيد السيطرة الواعية.',
          },
          {
            question: 'كيف يؤثر وضع التدرج الرمادي غالباً على الاستخدام؟',
            options: [
              'يقلل التحفيز البصري ويجعل الخلاصة اللانهائية أقل جذباً',
              'يضاعف سرعة الإنترنت',
              'يحذف الصور المحفوظة',
            ],
            correct: 0,
            explanation: 'دون ألوان التنبيه الصارخة يفقد التطبيق جزءاً كبيراً من جاذبيته التلقائية.',
          },
        ],
      },
    ],
  },
  tr: {
    ui: {
      readTab: 'Dersi oku',
      quizTab: 'Bilgi testi',
      factLabel: 'Bilgi kontrolü',
      exampleLabel: 'Günlük örnek',
      explanationLabel: 'Açıklama:',
      checkAnswersBtn: 'Yanıtları kontrol et',
      quizDoneTitle: 'Bilgi testi tamamlandı!',
      quizPerfectDesc: 'Mükemmel! Tüm soruları ilk seferde doğru yanıtladın.',
      quizGoodDesc: 'Harika iş! Soruların altındaki açıklamaları inceleyebilirsin.',
      backToAllBtn: 'Tüm derslere dön',
      completedBadge: 'Tamamlandı',
      openLessonBtn: 'Dersi aç',
      reviewLessonBtn: 'Tekrar incele',
      quizCountSuffix: 'test sorusu',
      progressCardLabel: 'Tamamlanan ders',
      progressTitle: 'İlerleme',
      learningProgressTitle: 'Öğrenme ilerlemesi',
      passedBadge: 'Geçildi',
      completedWord: 'tamamlandı',
      ofWord: '/',
      quizCtaTitle: 'Dersi anladın mı? Bilgini test et!',
      questionLabel: 'Soru',
      correctLabel: 'Doğru',
      almostRightLabel: 'Tam değil',
    },
    lessons: [
      {
        id: 'gehirn',
        title: 'Kaydırırken beyinde neler olur?',
        tag: 'Nörobiyoloji',
        readTime: '4 dk.',
        summary: 'Kısa videolar ve sonsuz akışlar dikkat süremizi ve prefrontal korteksi neden yorar?',
        content: [
          { type: 'heading', content: 'Hızlı uyaranlar ve derin düşünme' },
          {
            type: 'text',
            content:
              'Hızlı kaydırma sırasında beynin saniyeler içinde yeni konular, duygular ve yüzler arasında geçiş yapar. Bu sürekli bağlam değişimi, planlama, dürtü kontrolü ve sakin odaklanmadan sorumlu prefrontal korteksten yüksek enerji harcatır.',
          },
          {
            type: 'fact',
            content:
              'Görev değiştirme araştırmaları, sık mikro kesintilerden sonra beynin derin öğrenmeye veya sakin okumaya dönmek için belirgin biçimde daha fazla süreye ihtiyaç duyduğunu gösterir.',
          },
          { type: 'heading', content: 'Durmanın neden zorlaştığı' },
          {
            type: 'text',
            content:
              'Platformlar sayfa sonu gibi doğal durma işaretlerini kaldırır. Görünür bir bitiş olmayınca beyin bilinçli karar yerine bir sonraki görsel dürtüye yönelir.',
          },
          {
            type: 'example',
            content:
              'Sadece tek bir mesaja yanıt vermek için telefonu eline alırsın, bir video daha kaydırırsın ve 25 dakika sonra molanın çoktan bittiğini fark edersin.',
          },
        ],
        quiz: [
          {
            question: 'Kaydırırken sürekli uyaran değişimi hangi beyin bölgesini en çok yorar?',
            options: [
              'Prefrontal korteks (odak ve dürtü kontrolünden sorumlu)',
              'Beyincik (yalnızca dengeden sorumlu)',
              'Görme siniri tamamen kapanır',
            ],
            correct: 0,
            explanation: 'Prefrontal korteks dikkati ve bilinçli kararları yönetir, sık bağlam değişiminde çabuk yorulur.',
          },
          {
            question: 'Sonsuz akışta zamanında durmayı zorlaştıran nedir?',
            options: [
              'Çok büyük yazı tipleri',
              'Sayfa sonu gibi doğal durma sinyallerinin olmaması',
              'Ekranda renk eksikliği',
            ],
            correct: 1,
            explanation: 'Sonsuz yükleme, durup düşünmek için doğal bir ara oluşmasını engeller.',
          },
        ],
      },
      {
        id: 'dopamin',
        title: 'Dopamin döngüsü ve öngörülemez ödül',
        tag: 'Psikoloji',
        readTime: '4 dk.',
        summary: 'Akışı yenilerken belirsizliğin neden garantili içerikten daha güçlü çekim oluşturduğu.',
        content: [
          { type: 'heading', content: 'Doygunluk değil beklenti' },
          {
            type: 'text',
            content:
              'Dopamin çoğu zaman yalnızca mutluluk hormonu sanılır. Aslında temel olarak arayış ve beklenti habercisidir: olası ama kesin olmayan bir ödül umduğumuzda yükselir.',
          },
          {
            type: 'fact',
            content:
              'Davranış psikolojisinde buna değişken pekiştirme denir: her gönderi ilginç olmadığı için bir sonraki kaydırmaya dair merak canlı kalır.',
          },
          { type: 'heading', content: 'Alışkanlık döngüsü olarak yenileme' },
          {
            type: 'text',
            content:
              'Can sıkıntısı veya hafif stres tetikleyici olur, telefona uzanmak rutine dönüşür ve ara sıra gelen şaşırtıcı bir klip döngüyü pekiştirir.',
          },
          {
            type: 'example',
            content:
              'Bir uygulamayı kapatıp telefonu bırakırsın ve yeni hiçbir şey olmamasına rağmen üç dakika sonra aynı uygulamayı tekrar açarsın.',
          },
        ],
        quiz: [
          {
            question: 'Akış kullanırken beyin özellikle ne zaman yoğun dopamin salgılar?',
            options: [
              'Uyaran olmadan uzun ve sakin düşünme sırasında',
              'Bir sonraki gönderide öngörülemez bir ödül beklentisindeyken',
              'Yalnızca telefon tamamen kapalıyken',
            ],
            correct: 1,
            explanation: 'Dopamin özellikle bir sonraki ilginç uyaranı arama ve bekleme dürtüsünü güçlendirir.',
          },
          {
            question: 'Psikoloji akıştaki düzensiz ve şaşırtıcı ödülleri nasıl adlandırır?',
            options: ['Değişken pekiştirme', 'Isıl doygunluk', 'Optik uyum'],
            correct: 0,
            explanation: 'Değişken pekiştirme, sıradaki içeriğin sürpriz biçimde ilgi çekici olabilmesi nedeniyle merakı yüksek tutar.',
          },
        ],
      },
      {
        id: 'psychische-gesundheit',
        title: 'Zihinsel denge, FOMO ve sosyal kıyaslama',
        tag: 'İyi Oluş',
        readTime: '5 dk.',
        summary: 'Sürekli ulaşılabilirliğin ve seçilmiş vitrinlerin iç huzuru nasıl etkilediği.',
        content: [
          { type: 'heading', content: 'Günlük hayata karşı seçme anlar' },
          {
            type: 'text',
            content:
              'Akışlarda çoğunlukla başkalarının özenle seçilmiş en iyi anlarını görürüz. Beynimiz bu parlatılmış kesitleri kendi sıradan günümüzle kıyaslar; bu da huzursuzluk veya FOMO (bir şeyi kaçırma korkusu) doğurabilir.',
          },
          {
            type: 'fact',
            content:
              'Gerçek arkadaşlarla doğrudan iletişim bağı güçlendirirken, uzun pasif kaydırma daha sık yorgunluk ve kıyaslama baskısıyla ilişkilidir.',
          },
          { type: 'heading', content: 'Yenilenme için bilinçli molalar' },
          {
            type: 'text',
            content:
              'Bildirimler olmadan geçirilen tek bir akşam bile sürekli yanıt verme hissini azaltır ve sinir sistemine dinlenme alanı tanır.',
          },
          {
            type: 'example',
            content:
              'Moladan sonra kimin gerçekten önemli olduğunu fark ettiğinde, 40 dakikalık akış yerine doğrudan tek bir mesaj yeterli olur.',
          },
        ],
        quiz: [
          {
            question: 'Hangi kullanım biçimi iyi oluşu genellikle daha olumlu destekler?',
            options: [
              'Saatlerce pasif biçimde başkalarının profillerini kıyaslamak',
              'Gerçek çevrendeki insanlarla amaçlı ve aktif iletişim kurmak',
              'Tüm bildirimleri 7/24 açık bırakmak',
            ],
            correct: 1,
            explanation: 'Doğrudan iletişim yakınlık kurarken pasif kaydırma yorgunluk yaratabilir.',
          },
          {
            question: 'FOMO kavramı neyi ifade eder?',
            options: [
              'Çevrimiçi önemli bir şeyi kaçırma korkusu',
              'Hızlı uyuma yöntemi',
              'Özel bir kamera ayarı',
            ],
            correct: 0,
            explanation: 'FOMO (Fear of Missing Out), sürekli güncel kalma baskısı hissini tanımlar.',
          },
        ],
      },
      {
        id: 'selbstwert',
        title: 'Beden algısı, filtreler ve gerçek özdeğer',
        tag: 'Öz Algı',
        readTime: '4 dk.',
        summary: 'Dijital kusursuzluğun neden çarpık olduğu ve beğenilerden bağımsız değer algısı.',
        content: [
          { type: 'heading', content: 'Algoritmik güzellik standartları' },
          {
            type: 'text',
            content:
              'Rötuş, güzellik filtreleri ve kusursuz ışık yapay ölçütleri sıradan gibi gösterir. Bu görselleri ne kadar sık görürsek normal algımız da o kadar kayar.',
          },
          {
            type: 'fact',
            content:
              'Medya psikolojisine göre güvensizlik tetikleyen hesapları takipten çıkmak iyi oluşu birkaç gün içinde belirgin biçimde iyileştirebilir.',
          },
          { type: 'heading', content: 'Sayıların ötesinde özdeğer' },
          {
            type: 'text',
            content:
              'Beğeniler insanın değerini değil algoritmanın anlık dikkatini ölçer. Gerçek güç ilişkilerde, merakta, mizahta ve yardımseverlikte görünür.',
          },
          {
            type: 'example',
            content:
              'Ayda bir takip listeni gözden geçir: ilham yerine baskı yaratan her şeyi sessize alabilirsin.',
          },
        ],
        quiz: [
          {
            question: 'Filtreler akışta öz algıyı neden sıkça bozar?',
            options: [
              'Aşırı düzenlenmiş görseller zamanla sıradan gerçeklik gibi algılandığı için',
              'Akıllı telefonlar yalnızca siyah-beyaz gösterdiği için',
              'Beğeniler otomatik silindiği için',
            ],
            correct: 0,
            explanation: 'Kusursuzlaştırılmış görsellere sık maruz kalmak içsel kıyaslama ölçütünü fark edilmeden kaydırır.',
          },
          {
            question: 'Sağlıksız kıyaslama baskısını hemen ne azaltır?',
            options: [
              'Başka profilleri daha sık incelemek',
              'Kötü hissettiren hesapları sessize almak veya takipten çıkmak',
              'Ekran parlaklığını en yükseğe açmak',
            ],
            correct: 1,
            explanation: 'Akışı bilinçli sadeleştirmek öz algıyı doğrudan korur.',
          },
        ],
      },
      {
        id: 'schlaf',
        title: 'Mavi ışık, uyarılma ve derin uyku',
        tag: 'Sağlık',
        readTime: '4 dk.',
        summary: 'Geç saatte kaydırmanın melatonin üzerindeki etkisi ve 30 dakikalık akşam sınırı.',
        content: [
          { type: 'heading', content: 'Sadece ışık uyanık tutmaz' },
          {
            type: 'text',
            content:
              'Parlak mavi tonlu ekran ışığı biyolojik saate gündüz sinyali verip melatonini baskılar. Ancak içerik de en az o kadar etkilidir: duygusal paylaşımlar ve hızlı klipler beyni alarmda tutar.',
          },
          {
            type: 'fact',
            content:
              'Uykudan 30–45 dakika önce ekransız sakin bir geçiş, yalnızca gece filtresi açıp kaydırmaya devam etmekten çok daha güçlü uykuya geçiş sağlar.',
          },
          { type: 'heading', content: 'Şarj noktası alışkanlığı' },
          {
            type: 'text',
            content:
              'Telefon yatağın ulaşım alanı dışında şarj edildiğinde gece yarısı veya uyanır uyanmaz uzanma alışkanlığı ortadan kalkar.',
          },
          {
            type: 'example',
            content:
              'Son akış turunu on sayfa kitap, sakin müzik veya 4-7-8 nefes egzersiziyle değiştir.',
          },
        ],
        quiz: [
          {
            question: 'İyi bir uyku için mavi ışık filtresi tek başına neden çoğu zaman yetmez?',
            options: [
              'Çünkü duygusal içerik ve hızlı uyaranlar beyni aktif tutmayı sürdürür',
              'Çünkü pili daha hızlı bitirir',
              'Çünkü alarm çalmaz',
            ],
            correct: 0,
            explanation: 'Işığın azaltılması kadar zihinsel uyarılmanın da yavaşlaması gerekir.',
          },
          {
            question: 'Akşam ve sabah hemen fayda sağlayan basit alışkanlık hangisidir?',
            options: [
              'Telefonu yastığın altına koymak',
              'Telefonu gece yataktan uzakta şarj etmek',
              'Uyumadan hemen önce tartışmalı yorumlar okumak',
            ],
            correct: 1,
            explanation: 'Fiziksel mesafe otomatik gece ve sabah kaydırmasını engeller.',
          },
        ],
      },
      {
        id: 'algorithmen',
        title: 'Öneri algoritmaları nasıl çalışır?',
        tag: 'Medya Okuryazarlığı',
        readTime: '5 dk.',
        summary: 'İzlenme süresi, tekrar oynatma ve güçlü duyguların neden daha çok yayıldığı.',
        content: [
          { type: 'heading', content: 'Geçer akçe: kalma süresi' },
          {
            type: 'text',
            content:
              'Bir algoritmanın sana neyin iyi geleceğine dair fikri yoktur. Parmağının nerede duraksadığını, bir klibi iki kez izleyip izlemediğini ve yorum yapıp yapmadığını saniyesi saniyesine ölçer.',
          },
          {
            type: 'fact',
            content:
              'Öfke, şaşkınlık veya endişe tetikleyen içerikler insanı sakin açıklamalardan daha uzun süre tutar; bu yüzden uç örnekler daha sık önerilir.',
          },
          { type: 'heading', content: 'Algoritmayı bilinçli eğitmek' },
          {
            type: 'text',
            content:
              'Tutarlı biçimde “İlgilenmiyorum” kullanır, arama geçmişini temizler ve sakin konuları seçersen akışın birkaç gün içinde belirgin biçimde değişir.',
          },
          {
            type: 'example',
            content:
              'Sinir bozucu kışkırtıcı bir videoyu kızmak için bile sonuna kadar izleme — sistem bunu güçlü ilgi olarak kaydeder.',
          },
        ],
        quiz: [
          {
            question: 'Sosyal medya öneri algoritmaları öncelikle neyi en üst düzeye çıkarır?',
            options: [
              'Mümkün olan en uzun kalma süresi ve etkileşimi',
              'Derin uyku süreni',
              'Günlük en düşük ekran süresini',
            ],
            correct: 0,
            explanation: 'Algoritmalar sonrasındaki ruh halinden bağımsız olarak dikkat süresini en üst düzeye çıkarır.',
          },
          {
            question: 'Bir videoyu sevmesen bile algoritmaya ilgi sinyali veren nedir?',
            options: [
              'Hızlıca geçmek ve “İlgilenmiyorum” seçmek',
              'Videoyu sonuna kadar izleyip yorumlarda uzun süre kalmak',
              'Uygulamayı kapatmak',
            ],
            correct: 1,
            explanation: 'Uzun izleme süresi ve yorum etkileşimi olumlu ilgi sinyali olarak işlenir.',
          },
        ],
      },
      {
        id: 'positives',
        title: 'Sağlıklı dijital rutinler oluşturma',
        tag: 'Pratik',
        readTime: '4 dk.',
        summary: 'Sosyal medyayı refleks yerine yaratıcılık ve iletişim aracı olarak kullanmak.',
        content: [
          { type: 'heading', content: 'Zaman tuzakları yerine araç' },
          {
            type: 'text',
            content:
              'Her şeyden tamamen vazgeçmek şart değildir. Önemli olan fark, belirli bir amaçla bilinçli kullanım ile yorgunken refleks olarak kaydırma arasındadır.',
          },
          {
            type: 'fact',
            content:
              'Bir uygulamayı açmadan önce kısaca “Burada tam olarak ne arıyorum?” diye sormak bilinçsiz oturumları çoğu zaman yarıya indirir.',
          },
          { type: 'heading', content: 'Gri tonlama ve belirli pencereler' },
          {
            type: 'text',
            content:
              'Akşam gri tonlama modu, adlandırılmış odak blokları ve yalnızca gerçek kişilerden gelen bildirimler kontrolü sana geri verir.',
          },
          {
            type: 'example',
            content:
              'Sosyal medyayı bir atölye ziyareti gibi kullan: planla gir, ilham al ve net bir kapanışla çık.',
          },
        ],
        quiz: [
          {
            question: 'Uygulamayı açmadan önceki hangi soru otomatik kaydırmayı en etkili şekilde azaltır?',
            options: [
              '“Şarjım yüzde kaç kaldı?”',
              '“Şu an burada tam olarak ne yapmak veya görmek istiyorum?”',
              '“Bugün kim çevrimiçi?”',
            ],
            correct: 1,
            explanation: 'Kısa bir niyet belirlemek otomatiği keser ve bilinçli kullanımı güçlendirir.',
          },
          {
            question: 'Telefon ekranında gri tonlama modu kullanımı nasıl etkiler?',
            options: [
              'Görsel aşırı yüklemeyi azaltır ve sonsuz akışı daha az çekici hale getirir',
              'İnternet hızını iki katına çıkarır',
              'Kayıtlı fotoğrafları siler',
            ],
            correct: 0,
            explanation: 'Parlak sinyal renkleri olmadan akış otomatik çekiminin büyük kısmını kaybeder.',
          },
        ],
      },
    ],
  },
};
