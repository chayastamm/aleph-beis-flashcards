import { expect, test } from '@jest/globals';
import { getStandaloneNekudahDrawing } from '../src/components/StandaloneNekudah';
import { getCardsForDeck, getRectanglePlaceholderMark } from '../src/utils';

import type { DeckType } from '../src/constants/decks';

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
