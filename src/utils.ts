import { DeckType, Subject, SUBJECT_OPTIONS, SubjectOption, HEBREW_BASIC_LETTERS, HEBREW_ENDING_LETTERS, NEKUDOS_EASY, NEKUDOS_HARD, NEKUDAH_MARKS } from './constants/decks';
import { COLOR_CARD_FILLS, ColorCardName, OTHER_COLOR_CARDS, BASIC_COLOR_CARDS } from './constants/colorCards';
import { EASY_SHAPES, HARD_SHAPES, ShapeName } from './constants/shapes';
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

// A fresh random sample of longer words each round; callers keep the result for the round.
function randomLongerWords(): string[] {
  return shuffled(LONGER_WORDS).slice(0, LONGER_WORDS_ROUND_SIZE);
}

// The Short Words and Long Words menus show only the right-count on the results
// screen, not the per-card right/wrong chips.
const WORD_DECK_TYPES = new Set<DeckType>([
  'wordsTwoLetters',
  'wordsThreeLetters',
  'wordsFourLetters',
  'wordsFiveLetters',
  'wordsLonger',
]);

export function isWordDeck(deckType: DeckType): boolean {
  return WORD_DECK_TYPES.has(deckType);
}

export function getCardsForDeck(deckType: DeckType): string[] {
  if (deckType === 'lettersNekudosRandom') return lettersWithRandomNekudos();
  if (isLettersNekudosDeck(deckType)) return lettersWithNekudah(NEKUDAH_BY_DECK[deckType]);
  switch (deckType) {
    case 'hebrewBasic':
      return HEBREW_BASIC_LETTERS;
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
    case 'shapesEasy':
      return EASY_SHAPES;
    case 'shapesHard':
      return HARD_SHAPES;
    case 'colorsBasic':
      return BASIC_COLOR_CARDS;
    case 'colorsOther':
      return OTHER_COLOR_CARDS;
    case 'wordsTwoLetters':
      return TWO_LETTER_WORDS;
    case 'wordsThreeLetters':
      return THREE_LETTER_WORDS;
    case 'wordsFourLetters':
      return FOUR_LETTER_WORDS;
    case 'wordsFiveLetters':
      return FIVE_LETTER_WORDS;
    case 'wordsLonger':
      return randomLongerWords();
  }
}

const ALL_SHAPES = new Set<string>([...EASY_SHAPES, ...HARD_SHAPES]);

// Shape cards are stored by shape name, e.g. "circle"; every other card is the text it shows.
export function isShapeCard(card: string): card is ShapeName {
  return ALL_SHAPES.has(card);
}

// Color cards are stored by color name, e.g. "purple".
export function isColorCard(card: string): card is ColorCardName {
  return Object.hasOwn(COLOR_CARD_FILLS, card);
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
// their cards draw the dot with a thin rectangle as the letter placeholder.
export function getRectanglePlaceholderMark(card: string): 'chirik' | 'cholam' | null {
  if (card === '\u00A0' + NEKUDAH_MARKS.chirik) return 'chirik';
  if (card === '\u00A0' + NEKUDAH_MARKS.cholam) return 'cholam';
  return null;
}

// A standalone mark's visible ink sits where the invisible carrier's base glyph
// would anchor it: low and slightly left for the below-letter marks, high for
// cholam. These per-mark layouts enlarge the mark and move its visible ink to
// the middle of the card. Font size is a ratio of the card width; translations
// are in em (fractions of the font size). Measured on the web build's Arimo.
type StandaloneMarkSpec = { fontSizeToCardWidth: number; translateXEm: number; translateYEm: number };

const DEFAULT_STANDALONE_MARK_SPEC: StandaloneMarkSpec = { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 };

// Keyed by the combining mark; the carrier is the same invisible space for all of them.
const STANDALONE_MARK_SPECS: Readonly<Record<string, StandaloneMarkSpec>> = {
  '\u05B8': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.46 }, // kamatz
  '\u05B7': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.432 }, // pasach
  '\u05B6': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // segol
  '\u05B4': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.476 }, // chirik
  '\u05B5': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.476 }, // tzairai
  '\u05B9': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: 0.4 }, // cholam
  '\u05BB': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // kubutz
  '\u05B0': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // shva
  '\u05B2': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // chataf pasach
  '\u05B1': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // chataf segol
  '\u05B3': { fontSizeToCardWidth: 2, translateXEm: 0.14, translateYEm: -0.443 }, // chataf kamatz
};

// The vav-based vowels need no carrier and no size boost; keyed by their full text.
const VAV_VOWEL_SPECS: Readonly<Record<string, StandaloneMarkSpec>> = {
  'וּ': { fontSizeToCardWidth: 0.85, translateXEm: 0.061, translateYEm: -0.043 }, // shuruk
  'וֹ': { fontSizeToCardWidth: 0.85, translateXEm: 0, translateYEm: 0.05 }, // vav cholam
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

// The name shown for a card in labels and results, e.g. "Circle" or "Purple"; letters and numbers show as-is.
export function getCardDisplayName(card: string): string {
  return isShapeCard(card) || isColorCard(card) ? card.charAt(0).toUpperCase() + card.slice(1) : card;
}

// Whether cards in this deck have a toggle that shows and hides their name.
export function doesDeckHaveAnswerToggle(deckType: DeckType): boolean {
  return SUBJECT_OPTIONS.some((option) => option.answerToggleDeckTypes?.includes(deckType));
}

// Keeps the round's deck order so a retry deck matches the results grid.
export function getMissedCardsInOrder(roundCards: string[], missedCards: string[]): string[] {
  return roundCards.filter((card) => missedCards.includes(card));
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
export function getFlashcardTextColor(card: string, backgroundColor: string): string {
  return COLORS.ink;
}

// Numbers are keyed on their value; letters and shape names on their characters,
// uppercased so "A" and "a" share a color.
export function getCardColor(card: string): string {
  // A color card is filled with the color it teaches.
  if (isColorCard(card)) return COLOR_CARD_FILLS[card].color;
  const colorKey = /^\d+$/.test(card)
    ? Number(card)
    : [...card.toUpperCase()].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return CARD_COLORS[colorKey % CARD_COLORS.length];
}

// SVG "points" for a regular polygon centered at (centerX, centerY), rotated by rotationDegrees.
export function getRegularPolygonPoints(
  sideCount: number,
  centerX: number,
  centerY: number,
  radius: number,
  rotationDegrees: number,
): string {
  return Array.from({ length: sideCount }, (_, index) => {
    const angle = ((rotationDegrees + (360 / sideCount) * index - 90) * Math.PI) / 180;
    return `${(centerX + radius * Math.cos(angle)).toFixed(1)},${(centerY + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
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
const CARD_ASPECT_RATIO = 0.72; // width / height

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
