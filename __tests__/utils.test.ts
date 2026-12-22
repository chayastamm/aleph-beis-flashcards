import { describe, expect, test } from '@jest/globals';
import {
  HEBREW_BASIC_LETTERS,
  HEBREW_ENDING_LETTERS,
  NEKUDAH_MARKS,
  NEKUDOS_EASY,
  NEKUDOS_HARD,
  SUBJECT_OPTIONS,
} from '../src/constants/decks';
import { FIVE_LETTER_WORDS, THREE_LETTER_WORDS, TWO_LETTER_WORDS } from '../src/constants/sightWords';
import { CARD_COLORS, COLORS, FLASHCARD_FONT_FAMILY, READER_FONT_FAMILY } from '../src/constants/theme';
import {
  CARD_ASPECT_RATIO,
  createConfettiPieceSettings,
  drawWords,
  dropUnplayedCards,
  formatElapsedClock,
  formatElapsedDuration,
  getCardColor,
  getCardSize,
  getCardTextSize,
  getCardsForDeck,
  getCompletionCards,
  getMissedCardsInOrder,
  getReaderFontFamily,
  getRectanglePlaceholderMark,
  getStandaloneMarkLayout,
  getStarPoints,
  getSubjectOption,
  getTextColorOn,
  getFlashcardTextColor,
  hasHebrewText,
  isStandaloneMark,
  resetWordQueues,
  shuffled,
} from '../src/utils';

test('expanding a word round never redeals its skipped or previously dealt words', () => {
  resetWordQueues();
  const dealt = drawWords('wordsTwoLetters', 90);
  const extra = drawWords('wordsTwoLetters', 20, dealt);
  expect(extra).toHaveLength(10);
  expect(new Set([...dealt, ...extra]).size).toBe(100);
});

const STANDALONE_CARDS = [...NEKUDOS_EASY, ...NEKUDOS_HARD];

describe('getCardsForDeck', () => {
  test('word decks deal their full word list', () => {
    expect(getCardsForDeck('wordsTwoLetters')).toEqual(TWO_LETTER_WORDS);
    expect(getCardsForDeck('wordsThreeLetters')).toEqual(THREE_LETTER_WORDS);
    expect(getCardsForDeck('wordsFiveLetters')).toEqual(FIVE_LETTER_WORDS);
  });

  test('the nekudos decks are the easy and hard lists', () => {
    expect(getCardsForDeck('nekudosEasy')).toEqual(NEKUDOS_EASY);
    expect(getCardsForDeck('nekudosHard')).toEqual(NEKUDOS_HARD);
    expect(getCardsForDeck('nekudosAll')).toEqual([...NEKUDOS_EASY, ...NEKUDOS_HARD]);
  });

  test('hebrewAll is the basic letters followed by the ending forms', () => {
    expect(getCardsForDeck('hebrewAll')).toEqual([...HEBREW_BASIC_LETTERS, ...HEBREW_ENDING_LETTERS]);
  });
});

describe('getSubjectOption', () => {
  test('each subject resolves to its own option', () => {
    for (const option of SUBJECT_OPTIONS) {
      expect(getSubjectOption(option.subject)).toBe(option);
    }
  });
});

describe('drawWords', () => {
  test('a round bigger than the list deals the whole list, uniquely', () => {
    resetWordQueues();
    const round = drawWords('wordsTwoLetters', 150);
    expect(round).toHaveLength(TWO_LETTER_WORDS.length);
    expect(new Set(round).size).toBe(TWO_LETTER_WORDS.length);
  });
});

describe('hasHebrewText', () => {
  test('detects Hebrew letters', () => {
    expect(hasHebrewText('אבג')).toBe(true);
    expect(hasHebrewText('Easy')).toBe(false);
    expect(hasHebrewText('')).toBe(false);
  });
});

describe('isStandaloneMark', () => {
  test('a mark on its invisible carrier is standalone; a marked letter is not', () => {
    expect(isStandaloneMark(NEKUDOS_EASY[0])).toBe(true);
    expect(isStandaloneMark('אָ')).toBe(false);
    expect(isStandaloneMark('וּ')).toBe(false);
    expect(isStandaloneMark('abc')).toBe(false);
  });
});

describe('getRectanglePlaceholderMark', () => {
  test('only standalone chirik and cholam get the rectangle placeholder', () => {
    expect(getRectanglePlaceholderMark(NEKUDOS_EASY[3])).toBe('chirik');
    expect(getRectanglePlaceholderMark(NEKUDOS_HARD[0])).toBe('cholam');
    expect(getRectanglePlaceholderMark(NEKUDOS_EASY[0])).toBeNull();
    expect(getRectanglePlaceholderMark('וּ')).toBeNull();
    expect(getRectanglePlaceholderMark('א')).toBeNull();
  });
});

describe('getStandaloneMarkLayout', () => {
  test('every standalone nekudah card has a layout; ordinary cards have none', () => {
    for (const card of STANDALONE_CARDS) {
      expect(getStandaloneMarkLayout(card, 300)).not.toBeNull();
    }
    expect(getStandaloneMarkLayout('א', 300)).toBeNull();
    expect(getStandaloneMarkLayout('אָב', 300)).toBeNull();
  });

  test('the layout scales with the card width', () => {
    const wide = getStandaloneMarkLayout(NEKUDOS_EASY[0], 300)!;
    const narrow = getStandaloneMarkLayout(NEKUDOS_EASY[0], 150)!;
    expect(wide.fontSize).toBeCloseTo(narrow.fontSize * 2);
    expect(wide.lineHeight).toBeCloseTo(wide.fontSize * 1.35);
    expect(wide.translateX).toBeCloseTo(narrow.translateX * 2);
    expect(wide.translateY).toBeCloseTo(narrow.translateY * 2);
  });

  test('the vav vowels draw near card size without a size boost', () => {
    for (const card of ['וּ', 'וֹ']) {
      const layout = getStandaloneMarkLayout(card, 300)!;
      expect(layout.fontSize).toBeCloseTo(300 * 0.85);
    }
  });
});

describe('getReaderFontFamily', () => {
  test('Hebrew text uses the flashcard typeface, Latin the reader typeface', () => {
    expect(getReaderFontFamily('אבג')).toBe(FLASHCARD_FONT_FAMILY);
    expect(getReaderFontFamily('Easy')).toBe(READER_FONT_FAMILY);
  });
});

describe('getCompletionCards', () => {
  test('the All deck lists ending forms right after their base letters', () => {
    const completion = getCompletionCards(getCardsForDeck('hebrewAll'), []);
    expect(completion).toHaveLength(34);
    expect(completion.indexOf('ך')).toBe(completion.indexOf('כ') + 2); // כ, ךּ, ך
    expect(completion.indexOf('ם')).toBe(completion.indexOf('מ') + 1);
    expect(completion.indexOf('ץ')).toBe(completion.indexOf('צ') + 1);
  });

  test('skipped cards are left out', () => {
    const completion = getCompletionCards(getCardsForDeck('hebrewAll'), ['א', 'ך']);
    expect(completion).not.toContain('א');
    expect(completion).not.toContain('ך');
    expect(completion).toHaveLength(32);
  });

  test('non-Hebrew decks keep their dealt order', () => {
    expect(getCompletionCards(['x', 'y', 'z'], ['y'])).toEqual(['x', 'z']);
  });
});

describe('getMissedCardsInOrder', () => {
  test('misses come back in round order', () => {
    expect(getMissedCardsInOrder(['a', 'b', 'c', 'd'], ['d', 'b'])).toEqual(['b', 'd']);
    expect(getMissedCardsInOrder(['a', 'b'], [])).toEqual([]);
  });
});

describe('dropUnplayedCards', () => {
  const round = ['a', 'b', 'c', 'd', 'e', 'f'];

  test('shrinks the round and keeps the showing card first', () => {
    const result = dropUnplayedCards(round, ['c', 'd', 'e', 'f'], 4)!;
    expect(result).not.toBeNull();
    expect(result.remainingCards[0]).toBe('c');
    expect(result.remainingCards).toHaveLength(2);
    expect(result.roundCards).toHaveLength(4);
    expect(result.droppedCards).toHaveLength(2);
    // Done cards are never dropped; dropped cards leave both lists.
    expect(result.roundCards).toEqual(expect.arrayContaining(['a', 'b']));
    for (const dropped of result.droppedCards) {
      expect(round).toContain(dropped);
      expect(result.remainingCards).not.toContain(dropped);
      expect(result.roundCards).not.toContain(dropped);
    }
  });

  test('keeps later cards in their original order', () => {
    const result = dropUnplayedCards(round, ['c', 'd', 'e', 'f'], 5)!;
    expect(result.remainingCards).toEqual([...result.remainingCards].sort());
  });

  test('returns null when the count leaves nothing to drop', () => {
    // Shrinking to the cards already done, or to the current size, changes nothing.
    expect(dropUnplayedCards(round, ['c', 'd', 'e', 'f'], 2)).toBeNull();
    expect(dropUnplayedCards(round, ['c', 'd', 'e', 'f'], 6)).toBeNull();
  });
});

describe('shuffled', () => {
  test('keeps every element and leaves the input alone', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    const result = shuffled(input);
    expect([...result].sort()).toEqual([...input].sort());
    expect(input).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('card colors', () => {
  test('every card gets one of the four card colors, deterministically', () => {
    for (const card of getCardsForDeck('hebrewAll')) {
      expect(CARD_COLORS).toContain(getCardColor(card));
      expect(getCardColor(card)).toBe(getCardColor(card));
    }
  });

  test('text on the light cards is ink; on the dark cards, white', () => {
    expect(getTextColorOn(COLORS.yellow)).toBe(COLORS.ink);
    expect(getTextColorOn(COLORS.green)).toBe(COLORS.ink);
    expect(getTextColorOn(COLORS.red)).toBe(COLORS.white);
    expect(getTextColorOn(COLORS.blue)).toBe(COLORS.white);
    expect(getFlashcardTextColor()).toBe(COLORS.ink);
  });
});

describe('getStarPoints', () => {
  test('ten alternating outer and inner points, starting straight up', () => {
    const points = getStarPoints(136, 50, 46, 21).split(' ');
    expect(points).toHaveLength(10);
    expect(points[0]).toBe('136.0,4.0');
  });
});

describe('elapsed time formats', () => {
  test('the play screen clock is m:ss', () => {
    expect(formatElapsedClock(0)).toBe('0:00');
    expect(formatElapsedClock(59000)).toBe('0:59');
    expect(formatElapsedClock(60000)).toBe('1:00');
    expect(formatElapsedClock(65000)).toBe('1:05');
    expect(formatElapsedClock(3599999)).toBe('59:59');
  });

  test('the finish screen duration reads like speech', () => {
    expect(formatElapsedDuration(0)).toBe('0 seconds');
    expect(formatElapsedDuration(1000)).toBe('1 second');
    expect(formatElapsedDuration(2000)).toBe('2 seconds');
    expect(formatElapsedDuration(60000)).toBe('1 minute');
    expect(formatElapsedDuration(120000)).toBe('2 minutes');
    expect(formatElapsedDuration(200000)).toBe('3 minutes and 20 seconds');
    expect(formatElapsedDuration(61000)).toBe('1 minute and 1 second');
  });
});

describe('getCardSize', () => {
  const noInsets = { top: 0, bottom: 0 };

  test('the card keeps its aspect ratio', () => {
    const size = getCardSize(390, 844, noInsets);
    expect(size.height).toBeCloseTo(size.width / CARD_ASPECT_RATIO);
  });

  test('the card fits narrow screens, wide screens, and short screens', () => {
    expect(getCardSize(390, 844, noInsets).width).toBeCloseTo(390 * 0.85);
    expect(getCardSize(1200, 1200, noInsets).width).toBe(360);
    // A very short screen: height is the binding constraint.
    const short = getCardSize(390, 400, noInsets);
    expect(short.height).toBeCloseTo((400 - 124 - 200) * 0.9);
  });

  test('safe area insets shrink the card', () => {
    const withInsets = getCardSize(390, 844, { top: 50, bottom: 34 });
    const without = getCardSize(390, 844, noInsets);
    expect(withInsets.width).toBeLessThan(without.width);
  });
});

describe('getCardTextSize', () => {
  test('one letter fills the card; two letters and words shrink to fit', () => {
    expect(getCardTextSize('א', 300).fontSize).toBeCloseTo(300 * 0.85);
    expect(getCardTextSize('10', 300).fontSize).toBeCloseTo(300 * 0.55);
    expect(getCardTextSize(FIVE_LETTER_WORDS[0], 300).fontSize).toBeCloseTo(300 * Math.min(0.42, 1.3 / 5));
  });

  test('line height tracks the font size', () => {
    const size = getCardTextSize('א', 300);
    expect(size.lineHeight).toBeCloseTo(size.fontSize * 1.35);
  });
});

describe('createConfettiPieceSettings', () => {
  test('makes one piece per count, on screen, cycling the card colors', () => {
    const pieces = createConfettiPieceSettings(9, 390);
    expect(pieces).toHaveLength(9);
    pieces.forEach((piece, index) => {
      expect(piece.left).toBeGreaterThanOrEqual(0);
      expect(piece.left).toBeLessThanOrEqual(390);
      expect(piece.color).toBe(CARD_COLORS[index % CARD_COLORS.length]);
      expect([1, -1]).toContain(piece.spinDirection);
      expect(piece.durationMs).toBeGreaterThanOrEqual(2500);
    });
  });
});
