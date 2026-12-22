import { describe, expect, test } from '@jest/globals';
import {
  DeckType,
  HEBREW_BASIC_LETTERS,
  HEBREW_ENDING_LETTERS,
  NEKUDAH_MARKS,
  NEKUDOS_EASY,
  NEKUDOS_HARD,
  Subject,
  SUBJECT_OPTIONS,
} from '../src/constants/decks';
import { HEBREW_GLYPHS, HebrewGlyphName } from '../src/constants/hebrewGlyphs';

const codePoints = (text: string) => [...text].map((character) => character.codePointAt(0));

describe('nekudah marks', () => {
  test('the thirteen nekudos are the right Unicode code points', () => {
    const expected: Record<string, number[]> = {
      kamatz: [0x05b8],
      pasach: [0x05b7],
      segol: [0x05b6],
      chirik: [0x05b4],
      tzairai: [0x05b5],
      cholam: [0x05b9],
      vavCholam: [0x05d5, 0x05b9],
      kubutz: [0x05bb],
      shva: [0x05b0],
      shuruk: [0x05d5, 0x05bc],
      chatafPasach: [0x05b2],
      chatafSegol: [0x05b1],
      chatafKamatz: [0x05b3],
    };
    expect(Object.keys(NEKUDAH_MARKS).sort()).toEqual(Object.keys(expected).sort());
    for (const [name, points] of Object.entries(expected)) {
      expect(codePoints(NEKUDAH_MARKS[name as keyof typeof NEKUDAH_MARKS])).toEqual(points);
    }
  });

  test('the standalone decks carry each combining mark on a no-break space', () => {
    const carrier = 0x00a0;
    expect(NEKUDOS_EASY.map(codePoints)).toEqual([
      [carrier, 0x05b8],
      [carrier, 0x05b7],
      [carrier, 0x05b6],
      [carrier, 0x05b4],
      [carrier, 0x05b5],
    ]);
    expect(NEKUDOS_HARD.map(codePoints)).toEqual([
      [carrier, 0x05b9],
      [0x05d5, 0x05b9],
      [carrier, 0x05bb],
      [carrier, 0x05b0],
      [0x05d5, 0x05bc],
      [carrier, 0x05b2],
      [carrier, 0x05b1],
      [carrier, 0x05b3],
    ]);
  });
});

describe('letter lists', () => {
  test('basic and ending letters have no duplicates', () => {
    expect(new Set(HEBREW_BASIC_LETTERS).size).toBe(HEBREW_BASIC_LETTERS.length);
    expect(new Set(HEBREW_ENDING_LETTERS).size).toBe(HEBREW_ENDING_LETTERS.length);
    const all = [...HEBREW_BASIC_LETTERS, ...HEBREW_ENDING_LETTERS];
    expect(new Set(all).size).toBe(all.length);
  });
});

describe('subject options', () => {
  const ALL_DECK_TYPES: DeckType[] = [
    'hebrewBasic',
    'hebrewEnding',
    'hebrewAll',
  'hebrewBeginner',
    'nekudosEasy',
    'nekudosHard',
    'nekudosAll',
    'lettersNekudosKamatz',
    'lettersNekudosPasach',
    'lettersNekudosSegol',
    'lettersNekudosChirik',
    'lettersNekudosTzairai',
    'lettersNekudosCholam',
    'lettersNekudosVavCholam',
    'lettersNekudosKubutz',
    'lettersNekudosShva',
    'lettersNekudosShuruk',
    'lettersNekudosChatafPasach',
    'lettersNekudosChatafSegol',
    'lettersNekudosChatafKamatz',
    'lettersNekudosRandom',
    'wordsTwoLetters',
    'wordsThreeLetters',
    'wordsFourLetters',
    'wordsFiveLetters',
    'wordsLonger',
  ];

  test('the five subjects each appear once', () => {
    const subjects = SUBJECT_OPTIONS.map((option) => option.subject);
    expect(new Set(subjects).size).toBe(subjects.length);
    expect(new Set<Subject>(subjects)).toEqual(
      new Set<Subject>(['letters', 'nekudos', 'lettersNekudos', 'shortWords', 'longWords']),
    );
  });

  test('every deck type appears in exactly one subject', () => {
    const offered = SUBJECT_OPTIONS.flatMap((option) => option.deckOptions.map((deck) => deck.deckType));
    expect(new Set(offered).size).toBe(offered.length);
    expect(new Set(offered)).toEqual(new Set(ALL_DECK_TYPES));
  });

  test('every deck option is fully labeled and colored', () => {
    for (const option of SUBJECT_OPTIONS) {
      expect(option.menuLabel).toBeTruthy();
      expect(option.cardNoun).toBeTruthy();
      for (const deck of option.deckOptions) {
        expect(deck.label).toBeTruthy();
        expect(deck.accessibilityLabel).toBeTruthy();
        expect(deck.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    }
  });
});

describe('menu glyph artwork', () => {
  test('every baked glyph has path data, a positive advance, and ordered bounds', () => {
    const names = Object.keys(HEBREW_GLYPHS) as HebrewGlyphName[];
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const glyph = HEBREW_GLYPHS[name];
      expect(glyph.d.length).toBeGreaterThan(0);
      expect(glyph.advance).toBeGreaterThan(0);
      const [minX, minY, maxX, maxY] = glyph.bounds;
      expect(minX).toBeLessThan(maxX);
      expect(minY).toBeLessThan(maxY);
    }
  });
});
