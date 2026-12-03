import { createContext, useContext } from 'react';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'lv', name: 'Latvian', nativeName: 'Latviešu' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
];

export type TranslationKey =
  | 'app.tagline'
  | 'nav.section'
  | 'nav.overview'
  | 'nav.progress'
  | 'nav.assistant'
  | 'nav.selfcheck'
  | 'nav.learn'
  | 'nav.help'
  | 'nav.eyecare'
  | 'nav.about'
  | 'theme.dark'
  | 'theme.light'
  | 'theme.darkShort'
  | 'theme.lightShort'
  | 'overview.title'
  | 'overview.subtitle'
  | 'overview.addEntry'
  | 'overview.updateToday'
  | 'overview.today'
  | 'overview.wellbeing'
  | 'overview.daysTracked'
  | 'overview.avg7'
  | 'overview.last7Title'
  | 'overview.last7Sub'
  | 'overview.allCharts'
  | 'overview.streaksTitle'
  | 'overview.dailyImpulse'
  | 'overview.markDone'
  | 'overview.undo'
  | 'overview.done'
  | 'progress.tag'
  | 'progress.title'
  | 'progress.subtitle'
  | 'progress.addBtn'
  | 'progress.avgScreen'
  | 'progress.avgWellbeing'
  | 'progress.weekChange'
  | 'progress.goalTitle'
  | 'progress.chartTitle'
  | 'progress.week'
  | 'progress.month'
  | 'progress.year'
  | 'progress.historyTitle'
  | 'assistant.tag'
  | 'assistant.title'
  | 'assistant.subtitle'
  | 'assistant.reset'
  | 'assistant.contextTitle'
  | 'assistant.placeholder'
  | 'assistant.suggestionsTitle'
  | 'selfcheck.tag'
  | 'selfcheck.title'
  | 'selfcheck.subtitle'
  | 'selfcheck.start'
  | 'selfcheck.back'
  | 'selfcheck.next'
  | 'selfcheck.restart'
  | 'learn.tag'
  | 'learn.title'
  | 'learn.subtitle'
  | 'learn.back'
  | 'learn.completed'
  | 'help.tag'
  | 'help.title'
  | 'help.subtitle'
  | 'help.tried'
  | 'help.progressTitle'
  | 'help.stepsTitle'
  | 'help.scienceTitle'
  | 'help.markTried'
  | 'help.unmarkTried'
  | 'timer.tag'
  | 'timer.focusTitle'
  | 'timer.breathTitle'
  | 'timer.focusTab'
  | 'timer.breathTab'
  | 'timer.start'
  | 'timer.pause'
  | 'timer.reset'
  | 'form.newTitle'
  | 'form.editTitle'
  | 'form.cancel'
  | 'form.screenTime'
  | 'form.date'
  | 'form.wellbeing'
  | 'form.note'
  | 'form.save'
  | 'eyecare.title'
  | 'eyecare.subtitle'
  | 'eyecare.start'
  | 'eyecare.pause'
  | 'eyecare.reset'
  | 'about.title'
  | 'about.subtitle';

type Dict = Partial<Record<TranslationKey, string>>;

export const TRANSLATIONS: Record<string, Dict> = {
  de: {
    'app.tagline': 'Bewusst online',
    'nav.section': 'Navigation',
    'nav.overview': 'Überblick',
    'nav.progress': 'Mein Fortschritt',
    'nav.assistant': 'KI-Assistent',
    'nav.selfcheck': 'Selbstcheck',
    'nav.learn': 'Lernzone',
    'nav.help': 'Hilfe & Übungen',
    'nav.eyecare': 'Augen-Pause',
    'nav.about': 'Über die App',
    'theme.dark': 'Nachtmodus',
    'theme.light': 'Tagmodus',
    'theme.darkShort': 'Dunkel',
    'theme.lightShort': 'Hell',
    'overview.title': 'Wochenübersicht',
    'overview.subtitle': 'Bildschirmzeit, Wohlbefinden und tägliche Reflexion auf einen Blick',
    'overview.addEntry': 'Eintrag hinzufügen',
    'overview.updateToday': 'Heute aktualisieren',
    'overview.today': 'Heute',
    'overview.wellbeing': 'Wohlbefinden',
    'overview.daysTracked': 'Erfasste Tage',
    'overview.avg7': 'Ø 7 Tage',
    'overview.last7Title': 'Letzte 7 Tage',
    'overview.last7Sub': 'Bildschirmzeit pro Tag im Verhältnis zum Tagesziel',
    'overview.allCharts': 'Alle Diagramme',
    'overview.streaksTitle': 'Serie & Meilensteine',
    'overview.dailyImpulse': 'Tagesimpuls',
    'overview.markDone': 'Als erledigt markieren',
    'overview.undo': 'Rückgängig',
    'overview.done': 'Erledigt',
    'progress.tag': 'Mein Fortschritt',
    'progress.title': 'Tracking & Auswertung',
    'progress.subtitle': 'Visualisiere deine Bildschirmzeit und dein Wohlbefinden im direkten Vergleich',
    'progress.addBtn': 'Eintrag erfassen',
    'progress.avgScreen': 'Ø Bildschirmzeit',
    'progress.avgWellbeing': 'Ø Wohlbefinden',
    'progress.weekChange': 'Veränderung zur Vorwoche',
    'progress.goalTitle': 'Persönliches Tagesziel',
    'progress.chartTitle': 'Bildschirmzeit & Wohlbefinden',
    'progress.week': 'Woche',
    'progress.month': 'Monat',
    'progress.year': 'Jahr',
    'progress.historyTitle': 'Erfasste Tage',
    'assistant.tag': 'KI-Assistent',
    'assistant.title': 'Reflexions-Begleiter',
    'assistant.subtitle': 'Verständliche Antworten, psychologische Hintergründe und praktische Alltagstipps',
    'assistant.reset': 'Verlauf zurücksetzen',
    'assistant.contextTitle': 'Persönlicher Kontext',
    'assistant.placeholder': 'Frag mich etwas über Bildschirmzeit, Vergleiche oder Scrollen...',
    'assistant.suggestionsTitle': 'Häufige Fragen von Jugendlichen',
    'selfcheck.tag': 'Selbstcheck',
    'selfcheck.title': 'Wie bewusst nutzt du Social Media?',
    'selfcheck.subtitle': '10 kurze Fragen zur persönlichen Reflexion — ohne Bewertung, nur für dich',
    'selfcheck.start': 'Selbstcheck starten',
    'selfcheck.back': 'Zurück',
    'selfcheck.next': 'Weiter',
    'selfcheck.restart': 'Check wiederholen',
    'learn.tag': 'Lernzone',
    'learn.title': 'Wissen & Psychologie',
    'learn.subtitle': 'Verstehe, wie Algorithmen, Dopamin und Aufmerksamkeit funktionieren',
    'learn.back': 'Zur Übersicht',
    'learn.completed': 'Abgeschlossen',
    'help.tag': 'Hilfe & Übungen',
    'help.title': 'Praktische Methoden',
    'help.subtitle': 'Konkrete Anleitungen für weniger Ablenkung, besseren Schlaf und mehr Gelassenheit',
    'help.tried': 'Ausprobiert',
    'help.progressTitle': 'Dein Trainings-Fortschritt',
    'help.stepsTitle': 'Schritt-für-Schritt-Anleitung',
    'help.scienceTitle': 'Psychologischer Hintergrund:',
    'help.markTried': 'Als ausprobiert markieren',
    'help.unmarkTried': 'Als noch nicht ausprobiert markieren',
    'timer.tag': 'Fokus-Werkzeug',
    'timer.focusTitle': 'Digital-Detox Fokus-Timer',
    'timer.breathTitle': 'Geführte 4-7-8 Atemübung',
    'timer.focusTab': 'Fokus-Timer',
    'timer.breathTab': '4-7-8 Atmung',
    'timer.start': 'Timer starten',
    'timer.pause': 'Pausieren',
    'timer.reset': 'Zurücksetzen',
    'form.newTitle': 'Heutigen Tag erfassen',
    'form.editTitle': 'Eintrag bearbeiten',
    'form.cancel': 'Abbrechen',
    'form.screenTime': 'Bildschirmzeit',
    'form.date': 'Datum',
    'form.wellbeing': 'Wohlbefinden (1.0 bis 5.0)',
    'form.note': 'Notiz zum Tag (optional)',
    'form.save': 'Eintrag speichern',
    'eyecare.title': 'Augen-Pause',
    'eyecare.subtitle': 'Ruhiges Augentraining gegen trockene und müde Augen nach langer Bildschirmzeit',
    'eyecare.start': 'Übung starten',
    'eyecare.pause': 'Pausieren',
    'eyecare.reset': 'Zurücksetzen',
    'about.title': 'Über Social Buddy',
    'about.subtitle': 'Hintergrund, Methodik und Zielsetzung der Projektarbeit in Klasse 10',
  },
  en: {
    'app.tagline': 'Mindful online',
    'nav.section': 'Navigation',
    'nav.overview': 'Overview',
    'nav.progress': 'My Progress',
    'nav.assistant': 'AI Assistant',
    'nav.selfcheck': 'Self-Check',
    'nav.learn': 'Learn Zone',
    'nav.help': 'Help & Exercises',
    'nav.eyecare': 'Eye Break',
    'nav.about': 'About App',
    'theme.dark': 'Dark Mode',
    'theme.light': 'Light Mode',
    'theme.darkShort': 'Dark',
    'theme.lightShort': 'Light',
    'overview.title': 'Weekly Overview',
    'overview.subtitle': 'Screen time, wellbeing and daily reflection at a glance',
    'overview.addEntry': 'Add entry',
    'overview.updateToday': 'Update today',
    'overview.today': 'Today',
    'overview.wellbeing': 'Wellbeing',
    'overview.daysTracked': 'Days tracked',
    'overview.avg7': '7-day avg',
    'overview.last7Title': 'Last 7 days',
    'overview.last7Sub': 'Daily screen time compared to your daily goal',
    'overview.allCharts': 'All charts',
    'overview.streaksTitle': 'Streaks & Milestones',
    'overview.dailyImpulse': 'Daily Prompt',
    'overview.markDone': 'Mark as done',
    'overview.undo': 'Undo',
    'overview.done': 'Done',
    'progress.tag': 'My Progress',
    'progress.title': 'Tracking & Analytics',
    'progress.subtitle': 'Visualize your screen time and wellbeing side by side',
    'progress.addBtn': 'Log entry',
    'progress.avgScreen': 'Avg screen time',
    'progress.avgWellbeing': 'Avg wellbeing',
    'progress.weekChange': 'Change vs. last week',
    'progress.goalTitle': 'Personal daily goal',
    'progress.chartTitle': 'Screen Time & Wellbeing',
    'progress.week': 'Week',
    'progress.month': 'Month',
    'progress.year': 'Year',
    'progress.historyTitle': 'Logged Days',
    'assistant.tag': 'AI Assistant',
    'assistant.title': 'Reflection Companion',
    'assistant.subtitle': 'Clear answers, psychological insights and practical daily tips',
    'assistant.reset': 'Reset chat',
    'assistant.contextTitle': 'Personal Context',
    'assistant.placeholder': 'Ask about screen time, social comparison or scrolling...',
    'assistant.suggestionsTitle': 'Common questions',
    'selfcheck.tag': 'Self-Check',
    'selfcheck.title': 'How mindfully do you use social media?',
    'selfcheck.subtitle': '10 short reflection questions — no judgment, just for you',
    'selfcheck.start': 'Start self-check',
    'selfcheck.back': 'Back',
    'selfcheck.next': 'Next',
    'selfcheck.restart': 'Retake check',
    'learn.tag': 'Learn Zone',
    'learn.title': 'Knowledge & Psychology',
    'learn.subtitle': 'Understand how algorithms, dopamine and attention work',
    'learn.back': 'Back to overview',
    'learn.completed': 'Completed',
    'help.tag': 'Help & Exercises',
    'help.title': 'Practical Methods',
    'help.subtitle': 'Actionable guides for less distraction, better sleep and calm focus',
    'help.tried': 'Tried',
    'help.progressTitle': 'Your training progress',
    'help.stepsTitle': 'Step-by-step guide',
    'help.scienceTitle': 'Psychological background:',
    'help.markTried': 'Mark as tried',
    'help.unmarkTried': 'Mark as not tried',
    'timer.tag': 'Focus Tool',
    'timer.focusTitle': 'Digital-Detox Focus Timer',
    'timer.breathTitle': 'Guided 4-7-8 Breathing',
    'timer.focusTab': 'Focus Timer',
    'timer.breathTab': '4-7-8 Breathing',
    'timer.start': 'Start timer',
    'timer.pause': 'Pause',
    'timer.reset': 'Reset',
    'form.newTitle': 'Log today',
    'form.editTitle': 'Edit entry',
    'form.cancel': 'Cancel',
    'form.screenTime': 'Screen time',
    'form.date': 'Date',
    'form.wellbeing': 'Wellbeing (1.0 to 5.0)',
    'form.note': 'Daily note (optional)',
    'form.save': 'Save entry',
    'eyecare.title': 'Eye Break',
    'eyecare.subtitle': 'Calm eye exercises to relieve dry and tired eyes after screen time',
    'eyecare.start': 'Start exercise',
    'eyecare.pause': 'Pause',
    'eyecare.reset': 'Reset',
    'about.title': 'About Social Buddy',
    'about.subtitle': 'Background, methodology and goals of the 10th-grade project',
  },
  ru: {
    'app.tagline': 'Осознанно онлайн',
    'nav.section': 'Навигация',
    'nav.overview': 'Обзор',
    'nav.progress': 'Мой прогресс',
    'nav.assistant': 'ИИ-ассистент',
    'nav.selfcheck': 'Самопроверка',
    'nav.learn': 'База знаний',
    'nav.help': 'Помощь и упражнения',
    'nav.eyecare': 'Зарядка для глаз',
    'nav.about': 'О приложении',
    'theme.dark': 'Тёмная тема',
    'theme.light': 'Светлая тема',
    'theme.darkShort': 'Тёмн.',
    'theme.lightShort': 'Светл.',
    'overview.title': 'Обзор недели',
    'overview.subtitle': 'Экранное время, самочувствие и ежедневная рефлексия',
    'overview.addEntry': 'Добавить запись',
    'overview.updateToday': 'Обновить сегодня',
    'overview.today': 'Сегодня',
    'overview.wellbeing': 'Самочувствие',
    'overview.daysTracked': 'Дней записано',
    'overview.avg7': 'Среднее за 7 дн.',
    'overview.last7Title': 'Последние 7 дней',
    'overview.last7Sub': 'Экранное время по дням относительно цели',
    'overview.allCharts': 'Все графики',
    'overview.streaksTitle': 'Серия и достижения',
    'overview.dailyImpulse': 'Задание дня',
    'overview.markDone': 'Отметить выполненным',
    'overview.undo': 'Отменить',
    'overview.done': 'Выполнено',
    'progress.tag': 'Мой прогресс',
    'progress.title': 'Трекинг и аналитика',
    'progress.subtitle': 'Сравнение экранного времени и самочувствия на наглядном графике',
    'progress.addBtn': 'Добавить день',
    'progress.avgScreen': 'Среднее время',
    'progress.avgWellbeing': 'Среднее настроение',
    'progress.weekChange': 'К прошлой неделе',
    'progress.goalTitle': 'Личная цель на день',
    'progress.chartTitle': 'Экранное время и самочувствие',
    'progress.week': 'Неделя',
    'progress.month': 'Месяц',
    'progress.year': 'Год',
    'progress.historyTitle': 'Записанные дни',
    'assistant.tag': 'ИИ-ассистент',
    'assistant.title': 'Помощник по рефлексии',
    'assistant.subtitle': 'Понятные ответы, психология привычек и практические советы',
    'assistant.reset': 'Сбросить чат',
    'assistant.contextTitle': 'Личный контекст',
    'assistant.placeholder': 'Спроси о скроллинге, привычках или экранном времени...',
    'assistant.suggestionsTitle': 'Частые вопросы',
    'selfcheck.tag': 'Самопроверка',
    'selfcheck.title': 'Насколько осознанно ты пользуешься соцсетями?',
    'selfcheck.subtitle': '10 коротких вопросов для саморефлексии — без оценок, только для тебя',
    'selfcheck.start': 'Начать проверку',
    'selfcheck.back': 'Назад',
    'selfcheck.next': 'Далее',
    'selfcheck.restart': 'Пройти заново',
    'learn.tag': 'База знаний',
    'learn.title': 'Знания и психология',
    'learn.subtitle': 'Как работают алгоритмы, дофамин и твоё внимание',
    'learn.back': 'К списку уроков',
    'learn.completed': 'Пройдено',
    'help.tag': 'Помощь и упражнения',
    'help.title': 'Практические методики',
    'help.subtitle': 'Пошаговые техники против отвлечений, для сна и спокойствия',
    'help.tried': 'Выполнено',
    'help.progressTitle': 'Твой прогресс тренировок',
    'help.stepsTitle': 'Пошаговая инструкция',
    'help.scienceTitle': 'Психологическое объяснение:',
    'help.markTried': 'Отметить как выполненное',
    'help.unmarkTried': 'Снять отметку',
    'timer.tag': 'Фокус-инструмент',
    'timer.focusTitle': 'Фокус-таймер без телефона',
    'timer.breathTitle': 'Дыхание 4-7-8',
    'timer.focusTab': 'Фокус-таймер',
    'timer.breathTab': 'Дыхание 4-7-8',
    'timer.start': 'Запустить таймер',
    'timer.pause': 'Пауза',
    'timer.reset': 'Сбросить',
    'form.newTitle': 'Записать день',
    'form.editTitle': 'Редактировать запись',
    'form.cancel': 'Отмена',
    'form.screenTime': 'Экранное время',
    'form.date': 'Дата',
    'form.wellbeing': 'Настроение (от 1.0 до 5.0)',
    'form.note': 'Заметка (необязательно)',
    'form.save': 'Сохранить',
    'eyecare.title': 'Зарядка для глаз',
    'eyecare.subtitle': 'Спокойные мини-игры против усталости и сухости глаз',
    'eyecare.start': 'Начать',
    'eyecare.pause': 'Пауза',
    'eyecare.reset': 'Сбросить',
    'about.title': 'О проекте Social Buddy',
    'about.subtitle': 'Идея, методика и цели школьного проекта (10 класс)',
  },
  lv: {
    'app.tagline': 'Apzināti tiešsaistē',
    'nav.section': 'Navigācija',
    'nav.overview': 'Pārskats',
    'nav.progress': 'Mans progress',
    'nav.assistant': 'MI asistents',
    'nav.selfcheck': 'Pašpārbaude',
    'nav.learn': 'Mācību zona',
    'nav.help': 'Palīdzība un vingrinājumi',
    'nav.eyecare': 'Acu pauze',
    'nav.about': 'Par lietotni',
    'theme.dark': 'Tumšais režīms',
    'theme.light': 'Gaišais režīms',
    'theme.darkShort': 'Tumšs',
    'theme.lightShort': 'Gaišs',
    'overview.title': 'Nedēļas pārskats',
    'overview.subtitle': 'Ekrāna laiks, pašsajūta un ikdienas refleksija vienuviet',
    'overview.addEntry': 'Pievienot ierakstu',
    'overview.updateToday': 'Atjaunināt šodienu',
    'overview.today': 'Šodien',
    'overview.wellbeing': 'Pašsajūta',
    'overview.daysTracked': 'Fiksētās dienas',
    'overview.avg7': '7 dienu vid.',
    'overview.last7Title': 'Pēdējās 7 dienas',
    'overview.last7Sub': 'Ekrāna laiks dienā salīdzinājumā ar mērķi',
    'overview.allCharts': 'Visi grafiki',
    'overview.streaksTitle': 'Sērija un sasniegumi',
    'overview.dailyImpulse': 'Dienas uzdevums',
    'overview.markDone': 'Atzīmēt kā paveiktu',
    'overview.undo': 'Atsaukt',
    'overview.done': 'Paveikts',
    'progress.tag': 'Mans progress',
    'progress.title': 'Izsekošana un analīze',
    'progress.subtitle': 'Salīdzini ekrāna laiku un pašsajūtu vienā grafikā',
    'progress.addBtn': 'Pievienot dienu',
    'progress.avgScreen': 'Vid. ekrāna laiks',
    'progress.avgWellbeing': 'Vid. pašsajūta',
    'progress.weekChange': 'Salīdzinājumā ar iepriekšējo nedēļu',
    'progress.goalTitle': 'Personīgais dienas mērķis',
    'progress.chartTitle': 'Ekrāna laiks un pašsajūta',
    'progress.week': 'Nedēļa',
    'progress.month': 'Mēnesis',
    'progress.year': 'Gads',
    'progress.historyTitle': 'Saglabātās dienas',
    'assistant.tag': 'MI asistents',
    'assistant.title': 'Refleksijas palīgs',
    'assistant.subtitle': 'Skaidras atbildes, psiholoģija un praktiski padomi',
    'assistant.reset': 'Notīrīt čatu',
    'assistant.contextTitle': 'Personīgais konteksts',
    'assistant.placeholder': 'Jautā par ekrāna laiku vai ritināšanu...',
    'assistant.suggestionsTitle': 'Biežākie jautājumi',
    'selfcheck.tag': 'Pašpārbaude',
    'selfcheck.title': 'Cik apzināti tu lieto sociālos medijus?',
    'selfcheck.subtitle': '10 īsi jautājumi pašrefleksijai',
    'selfcheck.start': 'Sākt pārbaudi',
    'selfcheck.back': 'Atpakaļ',
    'selfcheck.next': 'Tālāk',
    'selfcheck.restart': 'Atkārtot pārbaudi',
    'learn.tag': 'Mācību zona',
    'learn.title': 'Zināšanas un psiholoģija',
    'learn.subtitle': 'Uzzini, kā darbojas algoritmi, dopamīns un uzmanība',
    'learn.back': 'Uz sarakstu',
    'learn.completed': 'Pabeigts',
    'help.tag': 'Palīdzība un vingrinājumi',
    'help.title': 'Praktiskās metodes',
    'help.subtitle': 'Konkrēti soļi mazākam stresam un labākam miegam',
    'help.tried': 'Izmēģināts',
    'help.progressTitle': 'Tavs treniņu progress',
    'help.stepsTitle': 'Soli pa solim',
    'help.scienceTitle': 'Psiholoģiskais pamatojums:',
    'help.markTried': 'Atzīmēt kā izmēģinātu',
    'help.unmarkTried': 'Noņemt atzīmi',
    'timer.tag': 'Fokusa rīks',
    'timer.focusTitle': 'Digitālā detoksa taimeris',
    'timer.breathTitle': 'Vadīta 4-7-8 elpošana',
    'timer.focusTab': 'Fokusa taimeris',
    'timer.breathTab': '4-7-8 elpošana',
    'timer.start': 'Sākt taimeri',
    'timer.pause': 'Pauze',
    'timer.reset': 'Atiestatīt',
    'form.newTitle': 'Pievienot šodienu',
    'form.editTitle': 'Rediģēt ierakstu',
    'form.cancel': 'Atcelt',
    'form.screenTime': 'Ekrāna laiks',
    'form.date': 'Datums',
    'form.wellbeing': 'Pašsajūta (1.0 līdz 5.0)',
    'form.note': 'Piezīme (neobligāti)',
    'form.save': 'Saglabāt',
    'eyecare.title': 'Acu pauze',
    'eyecare.subtitle': 'Mierīgi acu vingrinājumi pret nogurumu pēc ekrāna laika',
    'eyecare.start': 'Sākt',
    'eyecare.pause': 'Pauze',
    'eyecare.reset': 'Atiestatīt',
    'about.title': 'Par Social Buddy',
    'about.subtitle': '10. klases projekta ideja, metodika un mērķi',
  },
  uk: {
    'app.tagline': 'Усвідомлено онлайн',
    'nav.section': 'Навігація',
    'nav.overview': 'Огляд',
    'nav.progress': 'Мій прогрес',
    'nav.assistant': 'ШІ-асистент',
    'nav.selfcheck': 'Самоперевірка',
    'nav.learn': 'Зона знань',
    'nav.help': 'Допомога та вправи',
    'nav.eyecare': 'Пауза для очей',
    'nav.about': 'Про додаток',
    'theme.dark': 'Темна тема',
    'theme.light': 'Світла тема',
    'theme.darkShort': 'Темна',
    'theme.lightShort': 'Світла',
    'overview.title': 'Огляд тижня',
    'overview.subtitle': 'Екранний час, самопочуття та щоденна рефлексія',
    'overview.addEntry': 'Додати запис',
    'overview.updateToday': 'Оновити сьогодні',
    'overview.today': 'Сьогодні',
    'overview.wellbeing': 'Самопочуття',
    'overview.daysTracked': 'Записаних днів',
    'overview.avg7': 'Середнє за 7 дн.',
    'overview.last7Title': 'Останні 7 днів',
    'overview.last7Sub': 'Екранний час за день відносно вашої цілі',
    'overview.allCharts': 'Усі графіки',
    'overview.streaksTitle': 'Серія та досягнення',
    'overview.dailyImpulse': 'Завдання дня',
    'overview.markDone': 'Позначити виконаним',
    'overview.undo': 'Скасувати',
    'overview.done': 'Виконано',
    'progress.tag': 'Мій прогрес',
    'progress.title': 'Трекінг та аналітика',
    'progress.subtitle': 'Порівняння екранного часу та самопочуття на графіку',
    'progress.addBtn': 'Додати день',
    'progress.avgScreen': 'Сер. екранний час',
    'progress.avgWellbeing': 'Сер. самопочуття',
    'progress.weekChange': 'До минулого тижня',
    'progress.goalTitle': 'Особиста ціль на день',
    'progress.chartTitle': 'Екранний час і самопочуття',
    'progress.week': 'Тиждень',
    'progress.month': 'Місяць',
    'progress.year': 'Рік',
    'progress.historyTitle': 'Записані дні',
    'assistant.tag': 'ШІ-асистент',
    'assistant.title': 'Помічник рефлексії',
    'assistant.subtitle': 'Зрозумілі відповіді, психологія звичок і практичні поради',
    'assistant.reset': 'Скинути чат',
    'assistant.contextTitle': 'Особистий контекст',
    'assistant.placeholder': 'Запитай про скролінг або екранний час...',
    'assistant.suggestionsTitle': 'Часті запитання',
    'selfcheck.tag': 'Самоперевірка',
    'selfcheck.title': 'Наскільки усвідомлено ти користуєшся соцмережами?',
    'selfcheck.subtitle': '10 коротких запитань для саморефлексії',
    'selfcheck.start': 'Почати перевірку',
    'selfcheck.back': 'Назад',
    'selfcheck.next': 'Далі',
    'selfcheck.restart': 'Пройти знову',
    'learn.tag': 'Зона знань',
    'learn.title': 'Знання та психологія',
    'learn.subtitle': 'Як працюють алгоритми, дофамін та увага',
    'learn.back': 'До списку',
    'learn.completed': 'Завершено',
    'help.tag': 'Допомога та вправи',
    'help.title': 'Практичні методи',
    'help.subtitle': 'Покрокові техніки для фокусу, сну та спокою',
    'help.tried': 'Виконано',
    'help.progressTitle': 'Твій прогрес тренувань',
    'help.stepsTitle': 'Покрокова інструкція',
    'help.scienceTitle': 'Психологічне пояснення:',
    'help.markTried': 'Позначити виконаним',
    'help.unmarkTried': 'Зняти позначку',
    'timer.tag': 'Фокус-інструмент',
    'timer.focusTitle': 'Фокус-таймер без телефону',
    'timer.breathTitle': 'Дихання 4-7-8',
    'timer.focusTab': 'Фокус-таймер',
    'timer.breathTab': 'Дихання 4-7-8',
    'timer.start': 'Запустити таймер',
    'timer.pause': 'Пауза',
    'timer.reset': 'Скинути',
    'form.newTitle': 'Записати день',
    'form.editTitle': 'Редагувати запис',
    'form.cancel': 'Скасувати',
    'form.screenTime': 'Екранний час',
    'form.date': 'Дата',
    'form.wellbeing': 'Самопочуття (1.0 до 5.0)',
    'form.note': 'Нотатка (необов’язково)',
    'form.save': 'Зберегти',
    'eyecare.title': 'Пауза для очей',
    'eyecare.subtitle': 'Спокійні вправи для очей після тривалого часу за екраном',
    'eyecare.start': 'Почати',
    'eyecare.pause': 'Пауза',
    'eyecare.reset': 'Скинути',
    'about.title': 'Про Social Buddy',
    'about.subtitle': 'Ідея, методика та мета проєкту 10 класу',
  },
};

interface I18nContextValue {
  lang: string;
  setLang: (code: string) => void;
  t: (key: TranslationKey) => string;
}

export const I18nContext = createContext<I18nContextValue>({
  lang: 'de',
  setLang: () => {},
  t: (key) => TRANSLATIONS.de[key] ?? key,
});

export function useI18n() {
  return useContext(I18nContext);
}
