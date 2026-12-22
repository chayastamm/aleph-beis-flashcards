import { describe, expect, test } from '@jest/globals';
import {
  DeckType,
  HEBREW_BASIC_LETTERS,
  HEBREW_ENDING_LETTERS,
  NEKUDOS_EASY,
  NEKUDOS_HARD,
  NEKUDAH_MARKS,
} from '../src/constants/decks';
import {
  FIVE_LETTER_WORDS,
  FOUR_LETTER_WORDS,
  LONGER_WORDS,
  LONGER_WORDS_ROUND_SIZE,
  THREE_LETTER_WORDS,
  TWO_LETTER_WORDS,
  WORD_ROUND_DEFAULT_COUNT,
  WORD_ROUND_MAX_COUNT,
  WORD_ROUND_MIN_COUNT,
} from '../src/constants/sightWords';
import {
  getCardsForDeck,
  getCardTextSize,
  getStandaloneNekudahForDeck,
  getSubjectOption,
  getWordCardsForRound,
  isWordDeck,
  resetWordQueues,
} from '../src/utils';

// Vowel points, dagesh and the shin/sin dots: everything that is not a letter.
const HEBREW_MARKS = /[֑-ׇ]/gu;
const letterCount = (text: string) => [...text.replace(HEBREW_MARKS, '')].length;

const SHIN_DOT = 'ׁ';
const SIN_DOT = 'ׂ';
const CHOLAM = 'ֹ';

describe('deck counts', () => {
  test('letter decks', () => {
    expect(getCardsForDeck('hebrewBasic')).toHaveLength(27);
    expect(getCardsForDeck('hebrewEnding')).toHaveLength(7);
    expect(getCardsForDeck('hebrewAll')).toHaveLength(34);
    expect(HEBREW_BASIC_LETTERS).toHaveLength(27);
    expect(HEBREW_ENDING_LETTERS).toHaveLength(7);
  });

  test('Beginner is fourth on the Letters menu and contains Aleph through Yud, with both Beis forms', () => {
    const options = getSubjectOption('letters').deckOptions;
    expect(options.map(({ deckType }) => deckType)).toEqual(['hebrewBasic', 'hebrewEnding', 'hebrewAll', 'hebrewBeginner']);
    expect(options[3].caption).toBe('Beginner');
    expect(getCardsForDeck('hebrewBeginner')).toEqual(['א', 'בּ', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י']);
  });

  test('nekudos decks are 5 easy, 8 hard, 13 all', () => {
    expect(NEKUDOS_EASY).toHaveLength(5);
    expect(NEKUDOS_HARD).toHaveLength(8);
    expect(getCardsForDeck('nekudosEasy')).toHaveLength(5);
    expect(getCardsForDeck('nekudosHard')).toHaveLength(8);
    expect(getCardsForDeck('nekudosAll')).toHaveLength(13);
  });

  test('every letters-with-nekudos deck deals the 27 basic letters', () => {
    const deckTypes = [
      'lettersNekudosKamatz', 'lettersNekudosPasach', 'lettersNekudosSegol',
      'lettersNekudosChirik', 'lettersNekudosTzairai', 'lettersNekudosCholam',
      'lettersNekudosVavCholam', 'lettersNekudosKubutz', 'lettersNekudosShva',
      'lettersNekudosShuruk', 'lettersNekudosChatafPasach', 'lettersNekudosChatafSegol',
      'lettersNekudosChatafKamatz', 'lettersNekudosRandom',
    ] as const;
    for (const deckType of deckTypes) {
      expect(getCardsForDeck(deckType)).toHaveLength(27);
    }
  });

  test('letters with nekudos never deals ending forms', () => {
    const endingForms = new Set(HEBREW_ENDING_LETTERS.map((letter) => letter.replace(HEBREW_MARKS, '')));
    for (const card of getCardsForDeck('lettersNekudosRandom')) {
      const baseLetter = [...card][0];
      expect(endingForms.has(baseLetter)).toBe(false);
    }
  });

  test('random longer words deals a fresh full round from the pool', () => {
    const round = getCardsForDeck('wordsLonger');
    expect(round).toHaveLength(LONGER_WORDS_ROUND_SIZE);
    expect(new Set(round).size).toBe(LONGER_WORDS_ROUND_SIZE);
    for (const word of round) {
      expect(LONGER_WORDS).toContain(word);
    }
  });
});

describe('one dot for shin and sin with cholam', () => {
  const cholamDeck = getCardsForDeck('lettersNekudosCholam');
  const shinCards = cholamDeck.filter((card) => card.includes('ש'));

  test('both shin forms are in the deck', () => {
    expect(shinCards).toHaveLength(2);
  });

  test('cholam replaces the letter dot on shin and sin', () => {
    for (const card of shinCards) {
      expect(card).not.toContain(SHIN_DOT);
      expect(card).not.toContain(SIN_DOT);
      // Exactly one dot remains: the cholam itself.
      expect(card).toBe('ש' + NEKUDAH_MARKS.cholam);
      expect(card).toBe(`ש${CHOLAM}`);
    }
  });

  test('other nekudos keep the shin and sin dots', () => {
    const kamatzDeck = getCardsForDeck('lettersNekudosKamatz');
    const shin = kamatzDeck.find((card) => card.includes(SHIN_DOT));
    const sin = kamatzDeck.find((card) => card.includes(SIN_DOT));
    expect(shin).toContain(NEKUDAH_MARKS.kamatz);
    expect(sin).toContain(NEKUDAH_MARKS.kamatz);
  });

  test('shuruk and vav cholam keep the letter dots and add a vav', () => {
    for (const deckType of ['lettersNekudosShuruk', 'lettersNekudosVavCholam'] as const) {
      const deck = getCardsForDeck(deckType);
      const shin = deck.find((card) => card.includes('ש'));
      expect(shin).toContain(SHIN_DOT);
      for (const card of deck) {
        expect(card.endsWith('וֹ') || card.endsWith('וּ')).toBe(true);
      }
    }
  });
});

describe('word lists', () => {
  const buckets: Array<[string, string[], number, number]> = [
    ['two-letter', TWO_LETTER_WORDS, 2, 2],
    ['three-letter', THREE_LETTER_WORDS, 3, 3],
    ['four-letter', FOUR_LETTER_WORDS, 4, 4],
    ['five-letter', FIVE_LETTER_WORDS, 5, 5],
    ['longer', LONGER_WORDS, 6, 20],
  ];

  test.each(buckets)('%s has 100 words', (_name, words) => {
    expect(words).toHaveLength(100);
  });

  test.each(buckets)('%s words are Hebrew only, with the right letter count', (_name, words, min, max) => {
    for (const word of words) {
      expect(word).toMatch(/^[א-ת֑-ׇ]+$/);
      const count = letterCount(word);
      expect(count).toBeGreaterThanOrEqual(min);
      expect(count).toBeLessThanOrEqual(max);
    }
  });

  test.each(buckets)('%s words have no duplicates', (_name, words) => {
    expect(new Set(words).size).toBe(words.length);
  });

  test('the word decks are the word decks', () => {
    for (const deckType of ['wordsTwoLetters', 'wordsThreeLetters', 'wordsFourLetters', 'wordsFiveLetters', 'wordsLonger'] as const) {
      expect(isWordDeck(deckType)).toBe(true);
    }
    expect(isWordDeck('hebrewAll')).toBe(false);
  });
});

describe('word round sampling', () => {
  const wordDecks: Array<[string, DeckType, string[]]> = [
    ['two-letter', 'wordsTwoLetters', TWO_LETTER_WORDS],
    ['three-letter', 'wordsThreeLetters', THREE_LETTER_WORDS],
    ['four-letter', 'wordsFourLetters', FOUR_LETTER_WORDS],
    ['five-letter', 'wordsFiveLetters', FIVE_LETTER_WORDS],
    ['longer', 'wordsLonger', LONGER_WORDS],
  ];

  test('the picker bounds are 5 to 30 around the 15-word default', () => {
    expect(WORD_ROUND_MIN_COUNT).toBe(5);
    expect(WORD_ROUND_DEFAULT_COUNT).toBe(15);
    expect(WORD_ROUND_MAX_COUNT).toBe(30);
  });

  test.each(wordDecks)('a %s round deals the picked count of unique words from its list', (_name, deckType, list) => {
    for (const count of [WORD_ROUND_MIN_COUNT, WORD_ROUND_DEFAULT_COUNT, WORD_ROUND_MAX_COUNT]) {
      const round = getWordCardsForRound(deckType, count);
      expect(round).toHaveLength(Math.min(count, list.length));
      expect(new Set(round).size).toBe(round.length);
      for (const word of round) expect(list).toContain(word);
    }
  });

  test('a Random Longer round can exceed the 15-word sample it deals by default', () => {
    expect(getCardsForDeck('wordsLonger')).toHaveLength(LONGER_WORDS_ROUND_SIZE);
    expect(getWordCardsForRound('wordsLonger', WORD_ROUND_MAX_COUNT)).toHaveLength(WORD_ROUND_MAX_COUNT);
  });

  test('back-to-back rounds deal different words until the list runs out', () => {
    // 100 words at 30 a round: three rounds stay disjoint.
    resetWordQueues();
    const rounds = [0, 1, 2].map(() => getWordCardsForRound('wordsLonger', WORD_ROUND_MAX_COUNT));
    const dealt = rounds.flat();
    expect(dealt).toHaveLength(90);
    expect(new Set(dealt).size).toBe(90);
  });

  test('the queue re-mixes without repeating within one round when the list runs out', () => {
    // Four rounds of 30 need a re-mix; each round on its own stays unique.
    resetWordQueues();
    const rounds = [0, 1, 2, 3].map(() => getWordCardsForRound('wordsTwoLetters', WORD_ROUND_MAX_COUNT));
    for (const round of rounds) {
      expect(new Set(round).size).toBe(WORD_ROUND_MAX_COUNT);
    }
  });
});

describe('Letters with Nekudos menu glyphs', () => {
  test('each nekudah deck button shows the card the nekudos flashcards deal', () => {
    const standaloneCards = [...NEKUDOS_EASY, ...NEKUDOS_HARD];
    const nekudahDeckTypes = [
      'lettersNekudosKamatz', 'lettersNekudosPasach', 'lettersNekudosSegol',
      'lettersNekudosChirik', 'lettersNekudosTzairai', 'lettersNekudosCholam',
      'lettersNekudosVavCholam', 'lettersNekudosKubutz', 'lettersNekudosShva',
      'lettersNekudosShuruk', 'lettersNekudosChatafPasach', 'lettersNekudosChatafSegol',
      'lettersNekudosChatafKamatz',
    ] as const;
    const glyphs = nekudahDeckTypes.map((deckType) => getStandaloneNekudahForDeck(deckType));
    // All thirteen nekudos show, each exactly as its standalone flashcard draws it.
    for (const glyph of glyphs) {
      expect(glyph).not.toBeNull();
      expect(standaloneCards).toContain(glyph);
    }
    expect(new Set(glyphs).size).toBe(13);
  });

  test('Random and non-nekudah decks have no menu glyph', () => {
    expect(getStandaloneNekudahForDeck('lettersNekudosRandom')).toBeNull();
    expect(getStandaloneNekudahForDeck('hebrewBasic')).toBeNull();
    expect(getStandaloneNekudahForDeck('wordsTwoLetters')).toBeNull();
  });
});

describe('card text sizing', () => {
  test('vowel points do not shrink the font', () => {
    const plain = getCardTextSize('ב', 300);
    const dotted = getCardTextSize('בָּ', 300);
    expect(dotted.fontSize).toBe(plain.fontSize);
  });

  test('words shrink as they get longer', () => {
    const two = getCardTextSize(TWO_LETTER_WORDS[0], 300).fontSize;
    const five = getCardTextSize(FIVE_LETTER_WORDS[0], 300).fontSize;
    expect(five).toBeLessThan(two);
  });
});
