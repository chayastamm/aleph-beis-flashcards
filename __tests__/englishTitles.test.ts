import { describe, expect, test } from '@jest/globals';
import { SUBJECT_OPTIONS } from '../src/constants/decks';
import { getCardsForDeck, getEnglishFlashcardTitle } from '../src/utils';

describe('English flashcard titles', () => {
  test.each([
    { subject: 'letters', deck: 'hebrewAll' },
    { subject: 'nekudos', deck: 'nekudosAll' },
  ] as const)('covers every $subject card with a distinct title-cased name', ({ subject, deck }) => {
    const cards = getCardsForDeck(deck);
    const titles = cards.map((card) => getEnglishFlashcardTitle(subject, card));
    expect(new Set(titles).size).toBe(cards.length);
    titles.forEach((title) => expect(title).toMatch(/^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/));
  });

  test('keeps letter dots and ending forms distinct', () => {
    expect(['בּ', 'ב', 'שׁ', 'שׂ', 'ךּ', 'ך'].map((card) => getEnglishFlashcardTitle('letters', card)))
      .toEqual(['Beis', 'Veis', 'Shin', 'Sin', 'Final Kaf', 'Final Chaf']);
  });

  test('uses the app’s existing vowel names', () => {
    const vowelDecks = SUBJECT_OPTIONS.find(({ subject }) => subject === 'lettersNekudos')!.deckOptions;
    const titles = getCardsForDeck('nekudosAll').map((card) => getEnglishFlashcardTitle('nekudos', card));
    expect([...titles].sort()).toEqual(vowelDecks.map(({ label }) => label).filter((label) => label !== 'Random').sort());
  });

  test.each(['lettersNekudos', 'shortWords', 'longWords'] as const)('does not label cards in %s', (subject) => {
    expect(getEnglishFlashcardTitle(subject, 'א')).toBeUndefined();
    expect(getEnglishFlashcardTitle(subject, 'וּ')).toBeUndefined();
  });
});
