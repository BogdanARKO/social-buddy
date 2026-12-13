import { createContext, useContext } from 'react';

export interface LanguageOption {
  code: 'de' | 'ru' | 'uk' | 'ar' | 'tr';
  name: string;
  nativeName: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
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
  | 'nav.signIn'
  | 'nav.signOut'
  | 'nav.myAccount'
  | 'nav.privacy'
  | 'nav.projectNote'
  | 'theme.dark'
  | 'theme.light'
  | 'theme.darkShort'
  | 'theme.lightShort'
  | 'overview.title'
  | 'overview.subtitle'
  | 'overview.addEntry'
  | 'overview.updateToday'
  | 'overview.entrySaved'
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
  | 'overview.addNow'
  | 'overview.visibleAfterEntry'
  | 'overview.selfcheckSub'
  | 'overview.learnSub'
  | 'overview.helpSub'
  | 'overview.todayLegend'
  | 'overview.inGoalLegend'
  | 'overview.overGoalLegend'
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
  | 'about.subtitle'
  | 'about.photoAlt'
  | 'about.photoReveal'
  | 'about.photoHide'
  | 'about.photoUnavailable';

type Dict = Record<TranslationKey, string>;

export const TRANSLATIONS: Record<LanguageOption['code'], Dict> = {
  de: {
    'app.tagline': 'Bewusst online',
    'nav.section': 'Navigation',
    'nav.overview': 'Überblick',
    'nav.progress': 'Fortschritt',
    'nav.assistant': 'KI-Assistent',
    'nav.selfcheck': 'Selbstcheck',
    'nav.learn': 'Lernzone',
    'nav.help': 'Hilfe & Übungen',
    'nav.eyecare': 'Augen-Pause',
    'nav.about': 'Über die App',
    'nav.signIn': 'Anmelden',
    'nav.signOut': 'Abmelden',
    'nav.myAccount': 'Mein Konto',
    'nav.privacy': 'Datenschutz',
    'nav.projectNote': 'Projektarbeit',
    'theme.dark': 'Nachtmodus',
    'theme.light': 'Tagmodus',
    'theme.darkShort': 'Dunkel',
    'theme.lightShort': 'Hell',
    'overview.title': 'Wochenübersicht',
    'overview.subtitle': 'Bildschirmzeit, Wohlbefinden und tägliche Reflexion im Blick',
    'overview.addEntry': 'Eintrag hinzufügen',
    'overview.updateToday': 'Heute aktualisieren',
    'overview.entrySaved': 'Eintrag gespeichert',
    'overview.today': 'Heute',
    'overview.wellbeing': 'Wohlbefinden',
    'overview.daysTracked': 'Erfasste Tage',
    'overview.avg7': 'Ø 7 Tage',
    'overview.last7Title': 'Letzte 7 Tage',
    'overview.last7Sub': 'Bildschirmzeit pro Tag im Verhältnis zum Ziel',
    'overview.allCharts': 'Alle Diagramme',
    'overview.streaksTitle': 'Serie & Meilensteine',
    'overview.dailyImpulse': 'Tagesimpuls',
    'overview.markDone': 'Als erledigt markieren',
    'overview.undo': 'Rückgängig',
    'overview.done': 'Erledigt',
    'overview.addNow': 'Jetzt eintragen',
    'overview.visibleAfterEntry': 'Nach Eintrag sichtbar',
    'overview.selfcheckSub': '10 Fragen · Reflexion',
    'overview.learnSub': 'Dopamin & Algorithmen',
    'overview.helpSub': 'Fokus-Timer & Atmung',
    'overview.todayLegend': 'Heute',
    'overview.inGoalLegend': 'Im Ziel',
    'overview.overGoalLegend': 'Über Ziel',
    'progress.tag': 'Mein Fortschritt',
    'progress.title': 'Tracking & Auswertung',
    'progress.subtitle': 'Bildschirmzeit und Wohlbefinden direkt vergleichen',
    'progress.addBtn': 'Eintrag erfassen',
    'progress.avgScreen': 'Ø Bildschirmzeit',
    'progress.avgWellbeing': 'Ø Wohlbefinden',
    'progress.weekChange': 'Zur Vorwoche',
    'progress.goalTitle': 'Persönliches Tagesziel',
    'progress.chartTitle': 'Bildschirmzeit & Wohlbefinden',
    'progress.week': 'Woche',
    'progress.month': 'Monat',
    'progress.year': 'Jahr',
    'progress.historyTitle': 'Erfasste Tage',
    'assistant.tag': 'KI-Assistent',
    'assistant.title': 'Reflexions-Begleiter',
    'assistant.subtitle': 'Verständliche Antworten, psychologische Hintergründe und Alltagstipps',
    'assistant.reset': 'Verlauf leeren',
    'assistant.contextTitle': 'Persönlicher Kontext',
    'assistant.placeholder': 'Frag etwas über Bildschirmzeit, Vergleiche oder Scrollen...',
    'assistant.suggestionsTitle': 'Häufige Fragen',
    'selfcheck.tag': 'Selbstcheck',
    'selfcheck.title': 'Wie bewusst nutzt du Social Media?',
    'selfcheck.subtitle': '10 kurze Fragen zur persönlichen Einordnung ohne Bewertung',
    'selfcheck.start': 'Selbstcheck starten',
    'selfcheck.back': 'Zurück',
    'selfcheck.next': 'Weiter',
    'selfcheck.restart': 'Check wiederholen',
    'learn.tag': 'Lernzone',
    'learn.title': 'Wissen & Psychologie',
    'learn.subtitle': 'Verstehe, wie Algorithmen, Dopamin und Aufmerksamkeit wirken',
    'learn.back': 'Zur Übersicht',
    'learn.completed': 'Abgeschlossen',
    'help.tag': 'Hilfe & Übungen',
    'help.title': 'Praktische Methoden',
    'help.subtitle': 'Konkrete Schritte für weniger Ablenkung und ruhigeren Schlaf',
    'help.tried': 'Ausprobiert',
    'help.progressTitle': 'Trainings-Fortschritt',
    'help.stepsTitle': 'Schritt-für-Schritt-Anleitung',
    'help.scienceTitle': 'Psychologischer Hintergrund:',
    'help.markTried': 'Als erledigt markieren',
    'help.unmarkTried': 'Markierung entfernen',
    'timer.tag': 'Fokus-Werkzeug',
    'timer.focusTitle': 'Digital-Detox Fokus-Timer',
    'timer.breathTitle': 'Geführte 4-7-8 Atemübung',
    'timer.focusTab': 'Fokus-Timer',
    'timer.breathTab': '4-7-8 Atmung',
    'timer.start': 'Starten',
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
    'eyecare.subtitle': 'Ruhiges Augentraining gegen müde Augen nach langer Bildschirmzeit',
    'eyecare.start': 'Übung starten',
    'eyecare.pause': 'Pausieren',
    'eyecare.reset': 'Zurücksetzen',
    'about.title': 'Über Social Buddy',
    'about.subtitle': 'Hintergrund, Methodik und Zielsetzung der Projektarbeit in Klasse 10',
    'about.photoAlt': 'Projektteam von Social Buddy: links Bohdan Kyrilov (Sicherheit & Schutz der Website), rechts Oleh Kivshar (Entwicklung & alles Weitere)',
    'about.photoReveal': 'Klicken zum Aufdecken',
    'about.photoHide': 'Verbergen',
    'about.photoUnavailable': 'Foto nicht verfügbar',
  },
  ru: {
    'app.tagline': 'Осознанно онлайн',
    'nav.section': 'Навигация',
    'nav.overview': 'Обзор',
    'nav.progress': 'Мой прогресс',
    'nav.assistant': 'ИИ-ассистент',
    'nav.selfcheck': 'Самопроверка',
    'nav.learn': 'База знаний',
    'nav.help': 'Помощь и практика',
    'nav.eyecare': 'Гимнастика для глаз',
    'nav.about': 'О проекте',
    'nav.signIn': 'Войти',
    'nav.signOut': 'Выйти',
    'nav.myAccount': 'Мой аккаунт',
    'nav.privacy': 'Конфиденциальность',
    'nav.projectNote': 'Учебный проект',
    'theme.dark': 'Тёмная тема',
    'theme.light': 'Светлая тема',
    'theme.darkShort': 'Тёмн.',
    'theme.lightShort': 'Светл.',
    'overview.title': 'Обзор недели',
    'overview.subtitle': 'Экранное время, самочувствие и ежедневные наблюдения',
    'overview.addEntry': 'Добавить запись',
    'overview.updateToday': 'Обновить сегодня',
    'overview.entrySaved': 'Запись сохранена',
    'overview.today': 'Сегодня',
    'overview.wellbeing': 'Самочувствие',
    'overview.daysTracked': 'Записано дней',
    'overview.avg7': 'Среднее за 7 дн.',
    'overview.last7Title': 'Последние 7 дней',
    'overview.last7Sub': 'Сравнение ежедневного экранного времени с вашей целью',
    'overview.allCharts': 'Все графики',
    'overview.streaksTitle': 'Серии и достижения',
    'overview.dailyImpulse': 'Задание дня',
    'overview.markDone': 'Отметить выполненным',
    'overview.undo': 'Отменить',
    'overview.done': 'Выполнено',
    'overview.addNow': 'Записать сейчас',
    'overview.visibleAfterEntry': 'Появится после записи',
    'overview.selfcheckSub': '10 вопросов · рефлексия',
    'overview.learnSub': 'Дофамин и алгоритмы',
    'overview.helpSub': 'Фокус-таймер и дыхание',
    'overview.todayLegend': 'Сегодня',
    'overview.inGoalLegend': 'В пределах цели',
    'overview.overGoalLegend': 'Выше цели',
    'progress.tag': 'Мой прогресс',
    'progress.title': 'Статистика и графики',
    'progress.subtitle': 'Связь между временем у экрана и вашим самочувствием',
    'progress.addBtn': 'Добавить день',
    'progress.avgScreen': 'Среднее время',
    'progress.avgWellbeing': 'Среднее состояние',
    'progress.weekChange': 'К прошлой неделе',
    'progress.goalTitle': 'Личная цель на день',
    'progress.chartTitle': 'Экранное время и самочувствие',
    'progress.week': 'Неделя',
    'progress.month': 'Месяц',
    'progress.year': 'Год',
    'progress.historyTitle': 'Сохранённые дни',
    'assistant.tag': 'ИИ-ассистент',
    'assistant.title': 'Помощник для рефлексии',
    'assistant.subtitle': 'Понятные разборы привычек, психология внимания и советы без нотаций',
    'assistant.reset': 'Очистить чат',
    'assistant.contextTitle': 'Личный контекст',
    'assistant.placeholder': 'Спросите про скроллинг, привычки или цифровой баланс...',
    'assistant.suggestionsTitle': 'Популярные вопросы',
    'selfcheck.tag': 'Самопроверка',
    'selfcheck.title': 'Насколько осознанно вы пользуетесь соцсетями?',
    'selfcheck.subtitle': '10 коротких вопросов для спокойной самооценки без оценок и ярлыков',
    'selfcheck.start': 'Начать тест',
    'selfcheck.back': 'Назад',
    'selfcheck.next': 'Далее',
    'selfcheck.restart': 'Пройти заново',
    'learn.tag': 'База знаний',
    'learn.title': 'Психология и алгоритмы',
    'learn.subtitle': 'Как работают ленты рекомендаций, дофамин и концентрация внимания',
    'learn.back': 'К урокам',
    'learn.completed': 'Пройдено',
    'help.tag': 'Практика',
    'help.title': 'Рабочие методики',
    'help.subtitle': 'Конкретные упражнения против переутомления, отвлечений и недосыпа',
    'help.tried': 'Выполнено',
    'help.progressTitle': 'Прогресс упражнений',
    'help.stepsTitle': 'Пошаговая инструкция',
    'help.scienceTitle': 'Научное обоснование:',
    'help.markTried': 'Отметить выполненным',
    'help.unmarkTried': 'Снять отметку',
    'timer.tag': 'Фокус-инструмент',
    'timer.focusTitle': 'Фокус-таймер без телефона',
    'timer.breathTitle': 'Дыхательная техника 4-7-8',
    'timer.focusTab': 'Фокус-таймер',
    'timer.breathTab': 'Дыхание 4-7-8',
    'timer.start': 'Запустить',
    'timer.pause': 'Пауза',
    'timer.reset': 'Сбросить',
    'form.newTitle': 'Записать сегодняшний день',
    'form.editTitle': 'Редактировать запись',
    'form.cancel': 'Отмена',
    'form.screenTime': 'Экранное время',
    'form.date': 'Дата',
    'form.wellbeing': 'Самочувствие (от 1.0 до 5.0)',
    'form.note': 'Заметка (необязательно)',
    'form.save': 'Сохранить',
    'eyecare.title': 'Гимнастика для глаз',
    'eyecare.subtitle': 'Спокойные упражнения для снятия напряжения после экрана',
    'eyecare.start': 'Начать',
    'eyecare.pause': 'Пауза',
    'eyecare.reset': 'Сбросить',
    'about.title': 'О проекте Social Buddy',
    'about.subtitle': 'Идея, подход и цели школьного проекта (10 класс)',
    'about.photoAlt': 'Команда проекта Social Buddy: слева — Богдан Кирилов (Bohdan Kyrilov, защита сайта), справа — Олег Кившар (разработка и всё остальное)',
    'about.photoReveal': 'Нажмите, чтобы показать',
    'about.photoHide': 'Скрыть',
    'about.photoUnavailable': 'Фото недоступно',
  },
  uk: {
    'app.tagline': 'Усвідомлено онлайн',
    'nav.section': 'Навігація',
    'nav.overview': 'Огляд',
    'nav.progress': 'Мій прогрес',
    'nav.assistant': 'ШІ-помічник',
    'nav.selfcheck': 'Самоперевірка',
    'nav.learn': 'База знань',
    'nav.help': 'Практика і вправи',
    'nav.eyecare': 'Пауза для очей',
    'nav.about': 'Про проєкт',
    'nav.signIn': 'Увійти',
    'nav.signOut': 'Вийти',
    'nav.myAccount': 'Мій акаунт',
    'nav.privacy': 'Конфіденційність',
    'nav.projectNote': 'Проєктна робота',
    'theme.dark': 'Темна тема',
    'theme.light': 'Світла тема',
    'theme.darkShort': 'Темна',
    'theme.lightShort': 'Світла',
    'overview.title': 'Огляд тижня',
    'overview.subtitle': 'Екранний час, самопочуття та щоденні нотатки на одному екрані',
    'overview.addEntry': 'Додати запис',
    'overview.updateToday': 'Оновити сьогодні',
    'overview.entrySaved': 'Запис збережено',
    'overview.today': 'Сьогодні',
    'overview.wellbeing': 'Самопочуття',
    'overview.daysTracked': 'Записано днів',
    'overview.avg7': 'Середнє за 7 дн.',
    'overview.last7Title': 'Останні 7 днів',
    'overview.last7Sub': 'Щоденний екранний час у порівнянні з вашою ціллю',
    'overview.allCharts': 'Усі графіки',
    'overview.streaksTitle': 'Серії та досягнення',
    'overview.dailyImpulse': 'Ідея дня',
    'overview.markDone': 'Позначити виконаним',
    'overview.undo': 'Скасувати',
    'overview.done': 'Виконано',
    'overview.addNow': 'Додати зараз',
    'overview.visibleAfterEntry': 'З’явиться після запису',
    'overview.selfcheckSub': '10 запитань · рефлексія',
    'overview.learnSub': 'Дофамін і алгоритми',
    'overview.helpSub': 'Фокус-таймер і дихання',
    'overview.todayLegend': 'Сьогодні',
    'overview.inGoalLegend': 'У межах цілі',
    'overview.overGoalLegend': 'Понад ціль',
    'progress.tag': 'Мій прогрес',
    'progress.title': 'Статистика та аналітика',
    'progress.subtitle': 'Порівнюйте екранний час та власне самопочуття в динаміці',
    'progress.addBtn': 'Додати день',
    'progress.avgScreen': 'Середній час',
    'progress.avgWellbeing': 'Середній настрій',
    'progress.weekChange': 'До минулого тижня',
    'progress.goalTitle': 'Особиста ціль на день',
    'progress.chartTitle': 'Екранний час і самопочуття',
    'progress.week': 'Тиждень',
    'progress.month': 'Місяць',
    'progress.year': 'Рік',
    'progress.historyTitle': 'Збережені дні',
    'assistant.tag': 'ШІ-помічник',
    'assistant.title': 'Помічник для рефлексії',
    'assistant.subtitle': 'Зрозумілі відповіді, психологія звичок та практичні підказки',
    'assistant.reset': 'Очистити чат',
    'assistant.contextTitle': 'Особистий контекст',
    'assistant.placeholder': 'Запитайте про скролінг, звички чи цифровий баланс...',
    'assistant.suggestionsTitle': 'Поширені запитання',
    'selfcheck.tag': 'Самоперевірка',
    'selfcheck.title': 'Наскільки усвідомлено ви користуєтеся соцмережами?',
    'selfcheck.subtitle': '10 стислих запитань для самоаналізу без оцінок і тиску',
    'selfcheck.start': 'Почати перевірку',
    'selfcheck.back': 'Назад',
    'selfcheck.next': 'Далі',
    'selfcheck.restart': 'Пройти знову',
    'learn.tag': 'База знань',
    'learn.title': 'Знання та психологія',
    'learn.subtitle': 'Як працюють алгоритми стрічок, дофамін і ваша увага',
    'learn.back': 'До списку',
    'learn.completed': 'Завершено',
    'help.tag': 'Практика і вправи',
    'help.title': 'Дієві методи',
    'help.subtitle': 'Покрокові техніки для спокійнішого сну та меншого відволікання',
    'help.tried': 'Виконано',
    'help.progressTitle': 'Ваш прогрес вправ',
    'help.stepsTitle': 'Покрокова інструкція',
    'help.scienceTitle': 'Наукове пояснення:',
    'help.markTried': 'Позначити виконаним',
    'help.unmarkTried': 'Зняти позначку',
    'timer.tag': 'Інструмент фокусу',
    'timer.focusTitle': 'Фокус-таймер без телефону',
    'timer.breathTitle': 'Дихальна практика 4-7-8',
    'timer.focusTab': 'Фокус-таймер',
    'timer.breathTab': 'Дихання 4-7-8',
    'timer.start': 'Запустити',
    'timer.pause': 'Пауза',
    'timer.reset': 'Скинути',
    'form.newTitle': 'Записати сьогоднішній день',
    'form.editTitle': 'Редагувати запис',
    'form.cancel': 'Скасувати',
    'form.screenTime': 'Екранний час',
    'form.date': 'Дата',
    'form.wellbeing': 'Самопочуття (1.0 до 5.0)',
    'form.note': 'Нотатка (необов’язково)',
    'form.save': 'Зберегти',
    'eyecare.title': 'Пауза для очей',
    'eyecare.subtitle': 'Спокійні вправи для зняття втоми очей після екрана',
    'eyecare.start': 'Почати',
    'eyecare.pause': 'Пауза',
    'eyecare.reset': 'Скинути',
    'about.title': 'Про Social Buddy',
    'about.subtitle': 'Ідея, методика та мета учнівського проєкту (10 клас)',
    'about.photoAlt': 'Команда проєкту Social Buddy: ліворуч — Богдан Кирилов (Bohdan Kyrilov, захист сайту), праворуч — Олег Ківшар (розробка та все інше)',
    'about.photoReveal': 'Натисніть, щоб показати',
    'about.photoHide': 'Сховати',
    'about.photoUnavailable': 'Фото недоступне',
  },
  ar: {
    'app.tagline': 'تصفح بوعي',
    'nav.section': 'القائمة',
    'nav.overview': 'نظرة عامة',
    'nav.progress': 'تقدمي',
    'nav.assistant': 'المساعد الذكي',
    'nav.selfcheck': 'التقييم الذاتي',
    'nav.learn': 'منطقة التعلم',
    'nav.help': 'المساعدة والتمارين',
    'nav.eyecare': 'راحة العين',
    'nav.about': 'عن التطبيق',
    'nav.signIn': 'تسجيل الدخول',
    'nav.signOut': 'تسجيل الخروج',
    'nav.myAccount': 'حسابي',
    'nav.privacy': 'الخصوصية',
    'nav.projectNote': 'مشروع مدرسي',
    'theme.dark': 'الوضع الليلي',
    'theme.light': 'الوضع النهاري',
    'theme.darkShort': 'داكن',
    'theme.lightShort': 'فاتح',
    'overview.title': 'ملخص الأسبوع',
    'overview.subtitle': 'وقت الشاشة وجودة يومك وتأملاتك في مكان واحد',
    'overview.addEntry': 'إضافة سجل',
    'overview.updateToday': 'تحديث اليوم',
    'overview.entrySaved': 'تم حفظ السجل',
    'overview.today': 'اليوم',
    'overview.wellbeing': 'الشعور العام',
    'overview.daysTracked': 'الأيام المسجلة',
    'overview.avg7': 'متوسط 7 أيام',
    'overview.last7Title': 'آخر 7 أيام',
    'overview.last7Sub': 'وقت الشاشة اليومي مقارنة بالهدف المحدد',
    'overview.allCharts': 'كل الرسوم البيانية',
    'overview.streaksTitle': 'الاستمرارية والإنجازات',
    'overview.dailyImpulse': 'تحدي اليوم',
    'overview.markDone': 'تحديد كمكتمل',
    'overview.undo': 'تراجع',
    'overview.done': 'مكتمل',
    'overview.addNow': 'سجل الآن',
    'overview.visibleAfterEntry': 'يظهر بعد التسجيل',
    'overview.selfcheckSub': '10 أسئلة · تأمل ذاتي',
    'overview.learnSub': 'الدوبامين والخوارزميات',
    'overview.helpSub': 'مؤقت التركيز والتنفس',
    'overview.todayLegend': 'اليوم',
    'overview.inGoalLegend': 'ضمن الهدف',
    'overview.overGoalLegend': 'تجاوز الهدف',
    'progress.tag': 'تقدمي',
    'progress.title': 'التتبع والتحليل',
    'progress.subtitle': 'قارن بين ساعات الشاشة وحالتك النفسية بشكل واضح',
    'progress.addBtn': 'تسجيل يوم',
    'progress.avgScreen': 'متوسط وقت الشاشة',
    'progress.avgWellbeing': 'متوسط المزاج',
    'progress.weekChange': 'مقارنة بالأسبوع الماضي',
    'progress.goalTitle': 'الهدف اليومي الشخصي',
    'progress.chartTitle': 'وقت الشاشة والشعور العام',
    'progress.week': 'أسبوع',
    'progress.month': 'شهر',
    'progress.year': 'سنة',
    'progress.historyTitle': 'الأيام المسجلة',
    'assistant.tag': 'المساعد الذكي',
    'assistant.title': 'رفيق التأمل',
    'assistant.subtitle': 'إجابات واضحة وخلفيات نفسية ونصائح عملية ليومك',
    'assistant.reset': 'مسح المحادثة',
    'assistant.contextTitle': 'السياق الشخصي',
    'assistant.placeholder': 'اسأل عن التصفح المفرط أو العادات أو وقت الشاشة...',
    'assistant.suggestionsTitle': 'أسئلة شائعة',
    'selfcheck.tag': 'التقييم الذاتي',
    'selfcheck.title': 'ما مدى وعيك في استخدام وسائل التواصل؟',
    'selfcheck.subtitle': '10 أسئلة قصيرة للتفكير الشخصي بهدوء ودون أحكام',
    'selfcheck.start': 'بدء التقييم',
    'selfcheck.back': 'السابق',
    'selfcheck.next': 'التالي',
    'selfcheck.restart': 'إعادة التقييم',
    'learn.tag': 'منطقة التعلم',
    'learn.title': 'المعرفة وعلم النفس',
    'learn.subtitle': 'افهم كيف تعمل الخوارزميات والدوبامين والانتباه',
    'learn.back': 'العودة للقائمة',
    'learn.completed': 'مكتمل',
    'help.tag': 'المساعدة والتمارين',
    'help.title': 'أساليب عملية',
    'help.subtitle': 'خطوات واضحة لتقليل التشتت وتحسين جودة النوم والهدوء',
    'help.tried': 'تمت التجربة',
    'help.progressTitle': 'تقدم التمارين',
    'help.stepsTitle': 'الخطوات بالتفصيل',
    'help.scienceTitle': 'التفسير العلمي:',
    'help.markTried': 'تحديد كمجرّب',
    'help.unmarkTried': 'إلغاء التحديد',
    'timer.tag': 'أداة التركيز',
    'timer.focusTitle': 'مؤقت التركيز والابتعاد عن الهاتف',
    'timer.breathTitle': 'تمرين التنفس الموجه 4-7-8',
    'timer.focusTab': 'مؤقت التركيز',
    'timer.breathTab': 'تنفس 4-7-8',
    'timer.start': 'ابدأ',
    'timer.pause': 'إيقاف مؤقت',
    'timer.reset': 'إعادة ضبط',
    'form.newTitle': 'تسجيل اليوم',
    'form.editTitle': 'تعديل السجل',
    'form.cancel': 'إلغاء',
    'form.screenTime': 'وقت الشاشة',
    'form.date': 'التاريخ',
    'form.wellbeing': 'الشعور العام (1.0 إلى 5.0)',
    'form.note': 'ملاحظة اليوم (اختياري)',
    'form.save': 'حفظ السجل',
    'eyecare.title': 'راحة العين',
    'eyecare.subtitle': 'تمارين هادئة لتخفيف إجهاد وجفاف العين بعد استخدام الشاشات',
    'eyecare.start': 'بدء التمرين',
    'eyecare.pause': 'إيقاف مؤقت',
    'eyecare.reset': 'إعادة ضبط',
    'about.title': 'عن Social Buddy',
    'about.subtitle': 'خلفية ومنهجية وأهداف مشروع الصف العاشر',
    'about.photoAlt': 'فريق مشروع Social Buddy: على اليسار بوهدان كيريلوف (Bohdan Kyrilov، حماية وأمن الموقع)، وعلى اليمين أوليغ كيفشار (التطوير وكل ما تبقى)',
    'about.photoReveal': 'انقر للإظهار',
    'about.photoHide': 'إخفاء',
    'about.photoUnavailable': 'الصورة غير متوفرة',
  },
  tr: {
    'app.tagline': 'Bilinçli kullanım',
    'nav.section': 'Gezinme',
    'nav.overview': 'Genel Bakış',
    'nav.progress': 'İlerlemem',
    'nav.assistant': 'Yapay Zeka Asistanı',
    'nav.selfcheck': 'Öz Değerlendirme',
    'nav.learn': 'Bilgi Alanı',
    'nav.help': 'Yardım ve Egzersizler',
    'nav.eyecare': 'Göz Molası',
    'nav.about': 'Uygulama Hakkında',
    'nav.signIn': 'Giriş Yap',
    'nav.signOut': 'Çıkış Yap',
    'nav.myAccount': 'Hesabım',
    'nav.privacy': 'Gizlilik',
    'nav.projectNote': 'Okul Projesi',
    'theme.dark': 'Koyu Tema',
    'theme.light': 'Açık Tema',
    'theme.darkShort': 'Koyu',
    'theme.lightShort': 'Açık',
    'overview.title': 'Haftalık Özet',
    'overview.subtitle': 'Ekran süresi, iyi oluş hali ve günlük değerlendirme tek yerde',
    'overview.addEntry': 'Kayıt Ekle',
    'overview.updateToday': 'Bugünü Güncelle',
    'overview.entrySaved': 'Kayıt kaydedildi',
    'overview.today': 'Bugün',
    'overview.wellbeing': 'İyi Oluş',
    'overview.daysTracked': 'Kayıtlı Günler',
    'overview.avg7': '7 Günlük Ort.',
    'overview.last7Title': 'Son 7 Gün',
    'overview.last7Sub': 'Günlük ekran sürenizin hedefinizle karşılaştırması',
    'overview.allCharts': 'Tüm Grafikler',
    'overview.streaksTitle': 'Seriler ve Başarılar',
    'overview.dailyImpulse': 'Günün Önerisi',
    'overview.markDone': 'Tamamlandı İşaretle',
    'overview.undo': 'Geri Al',
    'overview.done': 'Tamamlandı',
    'overview.addNow': 'Şimdi ekle',
    'overview.visibleAfterEntry': 'Kayıt sonrası görünür',
    'overview.selfcheckSub': '10 soru · öz değerlendirme',
    'overview.learnSub': 'Dopamin ve algoritmalar',
    'overview.helpSub': 'Odak zamanlayıcı ve nefes',
    'overview.todayLegend': 'Bugün',
    'overview.inGoalLegend': 'Hedef içinde',
    'overview.overGoalLegend': 'Hedef üstü',
    'progress.tag': 'İlerlemem',
    'progress.title': 'Takip ve Analiz',
    'progress.subtitle': 'Ekran süreniz ile ruh halinizi doğrudan karşılaştırın',
    'progress.addBtn': 'Gün Ekle',
    'progress.avgScreen': 'Ort. Ekran Süresi',
    'progress.avgWellbeing': 'Ort. İyi Oluş',
    'progress.weekChange': 'Geçen haftaya göre',
    'progress.goalTitle': 'Kişisel Günlük Hedef',
    'progress.chartTitle': 'Ekran Süresi ve İyi Oluş',
    'progress.week': 'Hafta',
    'progress.month': 'Ay',
    'progress.year': 'Yıl',
    'progress.historyTitle': 'Kayıtlı Günler',
    'assistant.tag': 'Yapay Zeka Asistanı',
    'assistant.title': 'Düşünme Rehberi',
    'assistant.subtitle': 'Anlaşılır yanıtlar, psikolojik temeller ve günlük pratik ipuçları',
    'assistant.reset': 'Sohbeti Sıfırla',
    'assistant.contextTitle': 'Kişisel Bağlam',
    'assistant.placeholder': 'Ekran süresi, alışkanlıklar veya kaydırma hakkında sorun...',
    'assistant.suggestionsTitle': 'Sık Sorulan Sorular',
    'selfcheck.tag': 'Öz Değerlendirme',
    'selfcheck.title': 'Sosyal medyayı ne kadar bilinçli kullanıyorsunuz?',
    'selfcheck.subtitle': 'Yargılamadan kişisel farkındalık için 10 kısa soru',
    'selfcheck.start': 'Testi Başlat',
    'selfcheck.back': 'Geri',
    'selfcheck.next': 'İleri',
    'selfcheck.restart': 'Testi Tekrarla',
    'learn.tag': 'Bilgi Alanı',
    'learn.title': 'Bilgi ve Psikoloji',
    'learn.subtitle': 'Algoritmaların, dopaminin ve dikkatin nasıl çalıştığını keşfedin',
    'learn.back': 'Listeye Dön',
    'learn.completed': 'Tamamlandı',
    'help.tag': 'Yardım ve Egzersizler',
    'help.title': 'Pratik Yöntemler',
    'help.subtitle': 'Daha az dikkat dağınıklığı ve kaliteli uyku için somut adımlar',
    'help.tried': 'Denendi',
    'help.progressTitle': 'Egzersiz İlerlemeniz',
    'help.stepsTitle': 'Adım Adım Rehber',
    'help.scienceTitle': 'Psikolojik Açıklama:',
    'help.markTried': 'Tamamlandı Olarak İşaretle',
    'help.unmarkTried': 'İşareti Kaldır',
    'timer.tag': 'Odak Aracı',
    'timer.focusTitle': 'Dijital Detoks Odak Zamanlayıcısı',
    'timer.breathTitle': 'Rehberli 4-7-8 Nefes Egzersizi',
    'timer.focusTab': 'Odak Zamanlayıcı',
    'timer.breathTab': '4-7-8 Nefes',
    'timer.start': 'Başlat',
    'timer.pause': 'Duraklat',
    'timer.reset': 'Sıfırla',
    'form.newTitle': 'Bugünü Kaydet',
    'form.editTitle': 'Kaydı Düzenle',
    'form.cancel': 'İptal',
    'form.screenTime': 'Ekran Süresi',
    'form.date': 'Tarih',
    'form.wellbeing': 'İyi Oluş (1.0 - 5.0)',
    'form.note': 'Günün notu (isteğe bağlı)',
    'form.save': 'Kaydı Kaydet',
    'eyecare.title': 'Göz Molası',
    'eyecare.subtitle': 'Uzun ekran süresi sonrası göz yorgunluğunu azaltan sakin egzersizler',
    'eyecare.start': 'Başlat',
    'eyecare.pause': 'Duraklat',
    'eyecare.reset': 'Sıfırla',
    'about.title': 'Social Buddy Hakkında',
    'about.subtitle': '10. sınıf proje çalışmasının amacı ve yöntemi',
    'about.photoAlt': 'Social Buddy proje ekibi: solda Bohdan Kyrilov (web sitesi güvenliği ve koruma), sağda Oleh Kivshar (geliştirme ve diğer tüm alanlar)',
    'about.photoReveal': 'Göstermek için tıklayın',
    'about.photoHide': 'Gizle',
    'about.photoUnavailable': 'Fotoğraf kullanılamıyor',
  },
};

interface I18nContextValue {
  lang: LanguageOption['code'];
  setLang: (code: LanguageOption['code']) => void;
  t: (key: TranslationKey) => string;
  isRtl: boolean;
}

export const I18nContext = createContext<I18nContextValue>({
  lang: 'de',
  setLang: () => {},
  t: (key) => TRANSLATIONS.de[key] ?? key,
  isRtl: false,
});

export function useI18n() {
  return useContext(I18nContext);
}
