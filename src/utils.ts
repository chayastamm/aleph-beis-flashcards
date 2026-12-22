import { DeckType, Subject, SUBJECT_OPTIONS, SubjectOption, HEBREW_BASIC_LETTERS, HEBREW_ENDING_LETTERS, NEKUDOS_EASY, NEKUDOS_HARD, NEKUDAH_MARKS } from './constants/decks';
import {
  FIVE_LETTER_WORDS,
  FOUR_LETTER_WORDS,
  LONGER_WORDS,
  LONGER_WORDS_ROUND_SIZE,
  THREE_LETTER_WORDS,
  TWO_LETTER_WORDS,
} from './constants/sightWords';
import { CARD_COLORS, COLORS, FLASHCARD_FONT_FAMILY, READER_FONT_FAMILY } from './constants/theme';

export function getSubjectOption(subject: Subject): SubjectOption {
  return SUBJECT_OPTIONS.find((option) => option.subject === subject)!;
}

// Letters with Nekudos: each button's nekudah, by deck.
const NEKUDAH_BY_DECK = {
  lettersNekudosKamatz: NEKUDAH_MARKS.kamatz,
  lettersNekudosPasach: NEKUDAH_MARKS.pasach,
  lettersNekudosSegol: NEKUDAH_MARKS.segol,
  lettersNekudosChirik: NEKUDAH_MARKS.chirik,
  lettersNekudosTzairai: NEKUDAH_MARKS.tzairai,
  lettersNekudosCholam: NEKUDAH_MARKS.cholam,
  lettersNekudosVavCholam: NEKUDAH_MARKS.vavCholam,
  lettersNekudosKubutz: NEKUDAH_MARKS.kubutz,
  lettersNekudosShva: NEKUDAH_MARKS.shva,
  lettersNekudosShuruk: NEKUDAH_MARKS.shuruk,
  lettersNekudosChatafPasach: NEKUDAH_MARKS.chatafPasach,
  lettersNekudosChatafSegol: NEKUDAH_MARKS.chatafSegol,
  lettersNekudosChatafKamatz: NEKUDAH_MARKS.chatafKamatz,
} as const;

type LettersNekudosDeckType = keyof typeof NEKUDAH_BY_DECK;

function isLettersNekudosDeck(deckType: DeckType): deckType is LettersNekudosDeckType {
  return deckType in NEKUDAH_BY_DECK;
}

// One letter carrying a nekudah. A vowel mark sits between the letter and its
// dagesh or shin dot (canonical order); shuruk and vav cholam's vav follows the whole letter.
// Exception: a cholam on shin or sin doubles as the letter's dot, so that dot
// comes off and the cholam's single dot stands alone, the way שֹ is written.
function applyNekudah(letter: string, nekudah: string): string {
  if (nekudah === NEKUDAH_MARKS.shuruk || nekudah === NEKUDAH_MARKS.vavCholam) return letter + nekudah;
  const [base, ...marks] = [...letter];
  if (nekudah === NEKUDAH_MARKS.cholam && (marks.includes('\u05C1') || marks.includes('\u05C2'))) return base + nekudah;
  return base + nekudah + marks.join('');
}

// Every basic letter with the same nekudah, in the Basic letters order.
// Letters with Nekudos leaves out the ending forms; the Letters menu's Ending
// and All decks still include them.
function lettersWithNekudah(nekudah: string): string[] {
  return HEBREW_BASIC_LETTERS.map((letter) => applyNekudah(letter, nekudah));
}

// Every basic letter with a freshly random nekudah; callers keep the result for the round.
function lettersWithRandomNekudos(): string[] {
  const marks = Object.values(NEKUDAH_MARKS);
  return HEBREW_BASIC_LETTERS.map((letter) => applyNekudah(letter, marks[Math.floor(Math.random() * marks.length)]));
}

// Per Chaya: each word length deals from a session-long shuffled queue of its full
// word list, so back-to-back rounds never repeat a word. A queue is mixed on first
// use and again when the app reloads (fresh module state) or when it runs out; a
// re-mix mid-round leaves out the words already dealt into that round.
const wordQueues = new Map<DeckType, { cards: string[]; next: number }>();

function getWordPoolForDeck(deckType: DeckType): string[] {
  switch (deckType) {
    case 'wordsTwoLetters':
      return TWO_LETTER_WORDS;
    case 'wordsThreeLetters':
      return THREE_LETTER_WORDS;
    case 'wordsFourLetters':
      return FOUR_LETTER_WORDS;
    case 'wordsFiveLetters':
      return FIVE_LETTER_WORDS;
    case 'wordsLonger':
      return LONGER_WORDS;
    default:
      return [];
  }
}

// Deals up to count words from the deck's session queue, continuing where the last
// round left off.
export function drawWords(deckType: DeckType, count: number, excludedWords: string[] = []): string[] {
  const pool = getWordPoolForDeck(deckType);
  const excluded = new Set(excludedWords);
  let queue = wordQueues.get(deckType);
  if (!queue) {
    queue = { cards: shuffled(pool), next: 0 };
    wordQueues.set(deckType, queue);
  }
  const target = Math.min(count, pool.filter((word) => !excluded.has(word)).length);
  const drawn: string[] = [];
  while (drawn.length < target) {
    if (queue.next >= queue.cards.length) {
      queue.cards = shuffled(pool.filter((word) => !excluded.has(word) && !drawn.includes(word)));
      queue.next = 0;
    }
    const nextWord = queue.cards[queue.next];
    queue.next += 1;
    if (!excluded.has(nextWord)) drawn.push(nextWord);
  }
  return drawn;
}

// The Short Words and Long Words menus show only the right-count on the results
// screen, not the per-card right/wrong chips.
type WordDeckType =
  | 'wordsTwoLetters'
  | 'wordsThreeLetters'
  | 'wordsFourLetters'
  | 'wordsFiveLetters'
  | 'wordsLonger';

const WORD_DECK_TYPES = new Set<DeckType>([
  'wordsTwoLetters',
  'wordsThreeLetters',
  'wordsFourLetters',
  'wordsFiveLetters',
  'wordsLonger',
]);

export function isWordDeck(deckType: DeckType): deckType is WordDeckType {
  return WORD_DECK_TYPES.has(deckType);
}

// The words a word round deals: the next cardCount words from the deck's session
// queue, so rounds in one session never repeat a word.
export function getWordCardsForRound(deckType: DeckType, cardCount: number): string[] {
  return drawWords(deckType, cardCount);
}

// Test hook: clears the session queues as if the app had reloaded.
export function resetWordQueues(): void {
  wordQueues.clear();
}

// The standalone-nekudah card a Letters with Nekudos menu button shows, exactly
// as the nekudos flashcards draw it: combining marks on the invisible no-break-
// space carrier, shuruk and vav cholam as their vav forms. Null for decks that
// have no single nekudah (Random, and every non-nekudah deck).
export function getStandaloneNekudahForDeck(deckType: DeckType): string | null {
  if (!isLettersNekudosDeck(deckType)) return null;
  const mark = NEKUDAH_BY_DECK[deckType];
  return mark.length > 1 ? mark : '\u00A0' + mark;
}

const ENGLISH_LETTER_TITLES = new Map<string, string>([
  ['א', 'Aleph'], ['בּ', 'Beis'], ['ב', 'Veis'], ['ג', 'Gimmel'], ['ד', 'Daled'],
  ['ה', 'Hei'], ['ו', 'Vav'], ['ז', 'Zayin'], ['ח', 'Ches'], ['ט', 'Tes'],
  ['י', 'Yud'], ['כּ', 'Kaf'], ['כ', 'Chaf'], ['ל', 'Lamed'], ['מ', 'Mem'],
  ['נ', 'Nun'], ['ס', 'Samech'], ['ע', 'Ayin'], ['פּ', 'Pei'], ['פ', 'Fei'],
  ['צ', 'Tzadi'], ['ק', 'Kuf'], ['ר', 'Reish'], ['שׁ', 'Shin'], ['שׂ', 'Sin'],
  ['תּ', 'Taf'], ['ת', 'Saf'],
  ['ךּ', 'Ende Kaf'], ['ך', 'Ende Chaf'], ['ם', 'Ende Mem'], ['ן', 'Ende Nun'],
  ['ףּ', 'Ende Pei'], ['ף', 'Ende Fei'], ['ץ', 'Ende Tzadi'],
]);

// Use the same spelling as the existing vowel deck names.
const ENGLISH_NEKUDAH_TITLES = new Map(
  getSubjectOption('lettersNekudos').deckOptions.flatMap(({ deckType, label }) => {
    const card = getStandaloneNekudahForDeck(deckType);
    return card === null ? [] : [[card, label] as const];
  }),
);

export function getEnglishFlashcardTitle(subject: Subject, card: string): string | undefined {
  if (subject === 'letters') return ENGLISH_LETTER_TITLES.get(card);
  if (subject === 'nekudos') return ENGLISH_NEKUDAH_TITLES.get(card);
  return undefined;
}

export function getCardsForDeck(deckType: DeckType): string[] {
  if (deckType === 'lettersNekudosRandom') return lettersWithRandomNekudos();
  if (isLettersNekudosDeck(deckType)) return lettersWithNekudah(NEKUDAH_BY_DECK[deckType]);
  if (isWordDeck(deckType)) {
    // Random Longer deals a round-sized sample; the other word decks play their whole list.
    return deckType === 'wordsLonger' ? drawWords('wordsLonger', LONGER_WORDS_ROUND_SIZE) : getWordPoolForDeck(deckType);
  }
  switch (deckType) {
    case 'hebrewBasic':
      return HEBREW_BASIC_LETTERS;
    case 'hebrewBeginner':
      // Through Yud, including both dotted Beis and undotted Veis.
      return HEBREW_BASIC_LETTERS.slice(0, HEBREW_BASIC_LETTERS.indexOf('י') + 1);
    case 'hebrewEnding':
      return HEBREW_ENDING_LETTERS;
    case 'hebrewAll':
      return [...HEBREW_BASIC_LETTERS, ...HEBREW_ENDING_LETTERS];
    case 'nekudosEasy':
      return NEKUDOS_EASY;
    case 'nekudosHard':
      return NEKUDOS_HARD;
    case 'nekudosAll':
      return [...NEKUDOS_EASY, ...NEKUDOS_HARD];
  }
}

export function hasHebrewText(text: string): boolean {
  return /\p{Script=Hebrew}/u.test(text);
}

// A nekudah on its invisible no-break-space carrier has no base glyph, so the
// mark hangs low and off-center in its line box. Cards and chips nudge it back.
export function isStandaloneMark(card: string): boolean {
  return card.replace(/\p{Mark}/gu, '').trim() === '';
}

// Standalone chirik and cholam are both one dot on the invisible carrier, so
// their cards draw the dot with a 2:3 rectangle as the letter placeholder.
export function getRectanglePlaceholderMark(card: string): 'chirik' | 'cholam' | null {
  if (card === '\u00A0' + NEKUDAH_MARKS.chirik) return 'chirik';
  if (card === '\u00A0' + NEKUDAH_MARKS.cholam) return 'cholam';
  return null;
}

// A standalone mark's visible ink sits where the invisible carrier's base glyph
// would anchor it: low and slightly left for the below-letter marks, high for
// cholam. These per-mark layouts enlarge the mark and move its visible ink to
// the middle of the card. Font size is a ratio of the card width; translations
// are in em (fractions of the font size). Pixel-measured on the web build's Frank Ruhl Libre; re-measure when the typeface changes.
type StandaloneMarkSpec = { fontSizeToCardWidth: number; translateXEm: number; translateYEm: number };

const DEFAULT_STANDALONE_MARK_SPEC: StandaloneMarkSpec = { fontSizeToCardWidth: 2, translateXEm: -0.065, translateYEm: -0.47 };

// Keyed by the combining mark; the carrier is the same invisible space for all of them.
const STANDALONE_MARK_SPECS: Readonly<Record<string, StandaloneMarkSpec>> = {
  '\u05B8': { fontSizeToCardWidth: 2, translateXEm: -0.047, translateYEm: -0.462 }, // kamatz
  '\u05B7': { fontSizeToCardWidth: 2, translateXEm: -0.05, translateYEm: -0.424 }, // pasach
  '\u05B6': { fontSizeToCardWidth: 2, translateXEm: -0.046, translateYEm: -0.464 }, // segol
  '\u05B4': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.476 }, // chirik
  '\u05B5': { fontSizeToCardWidth: 2, translateXEm: -0.045, translateYEm: -0.426 }, // tzairai
  '\u05B9': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: 0.4 }, // cholam
  '\u05BB': { fontSizeToCardWidth: 2, translateXEm: -0.041, translateYEm: -0.508 }, // kubutz
  '\u05B0': { fontSizeToCardWidth: 2, translateXEm: 0.017, translateYEm: -0.483 }, // shva
  '\u05B2': { fontSizeToCardWidth: 2, translateXEm: -0.121, translateYEm: -0.447 }, // chataf pasach
  '\u05B1': { fontSizeToCardWidth: 2, translateXEm: -0.105, translateYEm: -0.471 }, // chataf segol
  '\u05B3': { fontSizeToCardWidth: 2, translateXEm: -0.099, translateYEm: -0.468 }, // chataf kamatz
};

// The vav-based vowels need no carrier and no size boost; keyed by their full text.
const VAV_VOWEL_SPECS: Readonly<Record<string, StandaloneMarkSpec>> = {
  'וּ': { fontSizeToCardWidth: 0.85, translateXEm: 0, translateYEm: 0.034 }, // shuruk
  'וֹ': { fontSizeToCardWidth: 0.85, translateXEm: 0, translateYEm: 0.069 }, // vav cholam
};

export type StandaloneMarkLayout = {
  fontSize: number;
  lineHeight: number;
  translateX: number;
  translateY: number;
};

// Card layout for a standalone nekudah (a bare mark, or a vav-based vowel), or
// null for an ordinary card.
export function getStandaloneMarkLayout(card: string, cardWidth: number): StandaloneMarkLayout | null {
  let spec = VAV_VOWEL_SPECS[card];
  if (!spec) {
    if (!isStandaloneMark(card)) return null;
    const mark = [...card].find((character) => /\p{Mark}/u.test(character));
    spec = (mark && STANDALONE_MARK_SPECS[mark]) || DEFAULT_STANDALONE_MARK_SPEC;
  }
  const fontSize = cardWidth * spec.fontSizeToCardWidth;
  return {
    fontSize,
    lineHeight: fontSize * CARD_LINE_HEIGHT_TO_FONT_SIZE,
    translateX: fontSize * spec.translateXEm,
    translateY: fontSize * spec.translateYEm,
  };
}

// Andika has no Hebrew glyphs. Use the flashcard typeface for Hebrew picker samples, too.
export function getReaderFontFamily(text: string): string {
  return hasHebrewText(text) ? FLASHCARD_FONT_FAMILY : READER_FONT_FAMILY;
}

// The All deck's results put ending forms next to their base letters.
const FINAL_FORMS_BY_BASE: Readonly<Record<string, readonly string[]>> = {
  כ: ['ךּ', 'ך'], מ: ['ם'], נ: ['ן'], פ: ['ףּ', 'ף'], צ: ['ץ'],
};
const HEBREW_COMPLETION_ORDER = HEBREW_BASIC_LETTERS.flatMap((card) => [
  card, ...(FINAL_FORMS_BY_BASE[card] ?? []),
]);

export function getCompletionCards(deckCards: string[], skippedCards: string[]): string[] {
  const shown = deckCards.filter((card) => !skippedCards.includes(card));
  return shown.every((card) => HEBREW_COMPLETION_ORDER.includes(card))
    ? HEBREW_COMPLETION_ORDER.filter((card) => shown.includes(card))
    : shown;
}

// Keeps the round's deck order so a retry deck matches the results grid.
export function getMissedCardsInOrder(roundCards: string[], missedCards: string[]): string[] {
  return roundCards.filter((card) => missedCards.includes(card));
}

// Randomly drop not-yet-played cards so the round has newCardCount cards. The card
// showing stays. Null when the count leaves nothing to drop.
export function dropUnplayedCards(
  roundCards: string[],
  remainingCards: string[],
  newCardCount: number,
): { roundCards: string[]; remainingCards: string[]; droppedCards: string[] } | null {
  const doneCardCount = roundCards.length - remainingCards.length;
  const keepCount = newCardCount - doneCardCount;
  if (keepCount < 1 || keepCount >= remainingCards.length) return null;
  const [currentCard, ...laterCards] = remainingCards;
  const keptCards = new Set(shuffled(laterCards).slice(0, keepCount - 1));
  const droppedCards = laterCards.filter((card) => !keptCards.has(card));
  return {
    roundCards: roundCards.filter((card) => !droppedCards.includes(card)),
    remainingCards: [currentCard, ...laterCards.filter((card) => keptCards.has(card))],
    droppedCards,
  };
}

export function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// White reads poorly on the light yellow and green, so those get dark ink.
export function getTextColorOn(backgroundColor: string): string {
  return backgroundColor === COLORS.yellow || backgroundColor === COLORS.green ? COLORS.ink : COLORS.white;
}

// Every card's text draws in ink. Measured against the four card colors, ink
// averages 5.4:1 contrast across the deck backgrounds while white averages 2.6:1,
// and one ink color reads calmer than a per-card white/black mix.
export function getFlashcardTextColor(): string {
  return COLORS.ink;
}

// Every card of a deck should not share a color, so the card's characters pick
// its color: changing one letter changes the color.
export function getCardColor(card: string): string {
  const colorKey = [...card].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return CARD_COLORS[colorKey % CARD_COLORS.length];
}

// SVG "points" for a five-pointed star, point up.
export function getStarPoints(centerX: number, centerY: number, outerRadius: number, innerRadius: number): string {
  return Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const angle = ((36 * index - 90) * Math.PI) / 180;
    return `${(centerX + radius * Math.cos(angle)).toFixed(1)},${(centerY + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
}

// Clock display for the play screen, e.g. "3:05".
export function formatElapsedClock(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

// Spoken-style duration for the finish screen, e.g. "3 minutes and 20 seconds".
export function formatElapsedDuration(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const pluralize = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;
  if (minutes === 0) return pluralize(seconds, 'second');
  if (seconds === 0) return pluralize(minutes, 'minute');
  return `${pluralize(minutes, 'minute')} and ${pluralize(seconds, 'second')}`;
}

// Header row, progress bar, and the End early row below it.
const PLAY_HEADER_HEIGHT = 124;
const PLAY_FOOTER_HEIGHT = 200;
const MAX_CARD_WIDTH = 360;
export const CARD_ASPECT_RATIO = 0.72; // width / height

// The letter-placeholder rectangle on standalone chirik and cholam drawings,
// as a fraction of the width of the surface (card or button) it draws on.
export const RECTANGLE_PLACEHOLDER_HEIGHT_TO_SURFACE_WIDTH = 0.75;

// Fit the card between the header and footer buttons on any screen size.
export function getCardSize(
  windowWidth: number,
  windowHeight: number,
  safeAreaInsets: { top: number; bottom: number },
): { width: number; height: number } {
  const availableHeight =
    windowHeight - safeAreaInsets.top - safeAreaInsets.bottom - PLAY_HEADER_HEIGHT - PLAY_FOOTER_HEIGHT;
  const width = Math.min(windowWidth * 0.85, MAX_CARD_WIDTH, availableHeight * 0.9 * CARD_ASPECT_RATIO);
  return { width, height: width / CARD_ASPECT_RATIO };
}

const SINGLE_CHARACTER_FONT_SIZE_TO_CARD_WIDTH = 0.85;
const TWO_CHARACTER_FONT_SIZE_TO_CARD_WIDTH = 0.55;
// Longer words share the card's width among their letters, up to this size.
const MAX_WORD_FONT_SIZE_TO_CARD_WIDTH = 0.42;
const WORD_WIDTH_TO_CARD_WIDTH_PER_LETTER = 1.3;
const CARD_LINE_HEIGHT_TO_FONT_SIZE = 1.35;

// Fills the card with a single letter or digit; longer cards (two-digit numbers, words) shrink so they fit across.
export function getCardTextSize(card: string, cardWidth: number): { fontSize: number; lineHeight: number } {
  // Combining dots take no width; a dotted Hebrew letter is still one glyph.
  const letterCount = [...card.replace(/\p{Mark}/gu, '')].length;
  let fontSizeToCardWidth = SINGLE_CHARACTER_FONT_SIZE_TO_CARD_WIDTH;
  if (letterCount === 2) fontSizeToCardWidth = TWO_CHARACTER_FONT_SIZE_TO_CARD_WIDTH;
  if (letterCount > 2) {
    fontSizeToCardWidth = Math.min(MAX_WORD_FONT_SIZE_TO_CARD_WIDTH, WORD_WIDTH_TO_CARD_WIDTH_PER_LETTER / letterCount);
  }
  const fontSize = cardWidth * fontSizeToCardWidth;
  return { fontSize, lineHeight: fontSize * CARD_LINE_HEIGHT_TO_FONT_SIZE };
}

export type ConfettiPieceSettings = {
  left: number;
  horizontalDrift: number;
  size: number;
  color: string;
  delayMs: number;
  durationMs: number;
  spinDirection: 1 | -1;
};

export function createConfettiPieceSettings(count: number, screenWidth: number): ConfettiPieceSettings[] {
  return Array.from({ length: count }, (_, index) => ({
    left: Math.random() * screenWidth,
    horizontalDrift: (Math.random() - 0.5) * 120,
    size: 8 + Math.random() * 10,
    color: CARD_COLORS[index % CARD_COLORS.length],
    delayMs: Math.random() * 1500,
    durationMs: 2500 + Math.random() * 2000,
    spinDirection: Math.random() > 0.5 ? 1 : -1,
  }));
}
