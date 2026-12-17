import { expect, test } from '@jest/globals';
import { getStandaloneNekudahDrawing } from '../src/components/StandaloneNekudah';
import { getCardsForDeck, getRectanglePlaceholderMark } from '../src/utils';

import { HEBREW_ENDING_LETTERS, type DeckType } from '../src/constants/decks';

const decks: [DeckType, number][] = [['nekudosEasy', 5], ['nekudosHard', 8], ['nekudosAll', 13]];

test.each(decks)('%s gives every card a visible standalone drawing', (deckName, expectedCount) => {
  const cards = getCardsForDeck(deckName);
  const drawings = cards.map(card => {
    const rectangle = getRectanglePlaceholderMark(card);
    if (rectangle) return rectangle;
    const drawing = getStandaloneNekudahDrawing(card);
    expect(drawing?.[1]).toMatch(/^M.+Z$/);
    return drawing?.[1];
  });
  expect(drawings).toHaveLength(expectedCount);
  expect(new Set(drawings).size).toBe(expectedCount);
});

// The only letter-bearing cards in these decks are the two vav-based vowels.
// A final letter cannot slip in as a card or as the carrier of a vowel point.
test.each(decks)('%s never deals an ending letter', (deckName) => {
  const cards = getCardsForDeck(deckName);
  const letterCards = cards.filter(card => /[א-ת]/u.test(card));
  expect(letterCards).toEqual(deckName === 'nekudosEasy' ? [] : ['וֹ', 'וּ']);
  const finalLetters = HEBREW_ENDING_LETTERS.map(([letter]) => letter);
  expect(cards.some(card => finalLetters.some(letter => card.includes(letter)))).toBe(false);
});
