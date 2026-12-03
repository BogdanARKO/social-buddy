export type MoodVibe = 'neutral' | 'good' | 'bad';

const BAD_PATTERNS = [
  // Russian
  'плох', 'ужас', 'груст', 'тоск', 'печал', 'устал', 'выгор', 'стресс', 'тревог', 'одинок', 'злюсь', 'ненавиж', 'тяжел', 'депресс', 'больн', 'хрен', 'отстой', 'дерьм', 'хуже', 'плачу',
  // German
  'schlecht', 'traurig', 'gestresst', 'müde', 'erschöpft', 'einsam', 'angst', 'schlimm', 'kacke', 'scheiß', 'depri', 'überfordert', 'druck', 'wütend', 'verletzt',
  // English
  'bad', 'sad', 'terrible', 'awful', 'horrible', 'tired', 'exhausted', 'stressed', 'anxious', 'lonely', 'angry', 'depressed', 'upset', 'hate', 'worst', 'cry',
  // Ukrainian / Latvian
  'поган', 'сумн', 'втом', 'slikti', 'skumji', 'nogur',
];

const GOOD_PATTERNS = [
  // Russian
  'хорош', 'отличн', 'супер', 'класс', 'крут', 'счастлив', 'радост', 'прекрасн', 'замечательн', 'кайф', 'лучше', 'бодр', 'вдохнов', 'улыб', 'люблю', 'весел',
  // German
  'gut', 'super', 'toll', 'wunderbar', 'glücklich', 'froh', 'ausgezeichnet', 'entspannt', 'stark', 'freude', 'prima', 'besser', 'motiviert', 'genial',
  // English
  'good', 'great', 'awesome', 'amazing', 'happy', 'wonderful', 'excited', 'calm', 'relaxed', 'proud', 'love', 'best', 'fantastic', 'better',
  // Ukrainian / Latvian
  'добр', 'чудов', 'гарн', 'labi', 'lieliski', 'priec',
];

export function detectMoodFromText(text: string): MoodVibe {
  const lower = text.toLowerCase();
  let badHits = 0;
  let goodHits = 0;

  for (const w of BAD_PATTERNS) {
    if (lower.includes(w)) badHits++;
  }
  for (const w of GOOD_PATTERNS) {
    if (lower.includes(w)) goodHits++;
  }

  // Handle negations like "не хорошо" / "nicht gut" / "not good"
  if (/(не\s+хорош|не\s+очень|nicht\s+gut|not\s+good|not\s+great)/.test(lower)) {
    badHits += 2;
    goodHits = Math.max(0, goodHits - 1);
  }

  if (badHits > goodHits && badHits > 0) return 'bad';
  if (goodHits > badHits && goodHits > 0) return 'good';
  return 'neutral';
}

export function emitMoodVibe(vibe: MoodVibe): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<MoodVibe>('social-buddy-mood', { detail: vibe }));
}
