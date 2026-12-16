import { View } from 'react-native';
import { CARD_ASPECT_RATIO } from '../utils';
import { StandaloneNekudah } from './StandaloneNekudah';

// A menu button's nekudah, drawn the same way the standalone nekudos flashcards
// draw it: the mark enlarged and centered, chirik and cholam on their thin
// rectangle letter placeholders. The layout math runs against a card of this
// width, so the button shows the card's nekudah at a smaller size.
// Chaya wants the buttons 40% shorter than the original card-proportioned mark
// area, so the mark area is 60% of the original button height (mark area plus
// the deck button's 28 of vertical padding), less that padding.
const BUTTON_VERTICAL_PADDING = 28;
const ORIGINAL_MARK_AREA_HEIGHT = 84 / CARD_ASPECT_RATIO;
const MARK_AREA_HEIGHT = 0.6 * (ORIGINAL_MARK_AREA_HEIGHT + BUTTON_VERTICAL_PADDING) - BUTTON_VERTICAL_PADDING;
const MARK_REFERENCE_CARD_WIDTH = MARK_AREA_HEIGHT * CARD_ASPECT_RATIO;
// Chaya wants the button glyphs 25% bigger than the card-proportioned layout gives.
const GLYPH_SCALE = 1.25;

export function NekudahButtonMark({ card, color }: { card: string; color: string }) {
  return (
    <View
      style={{
        alignSelf: 'stretch',
        height: MARK_AREA_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <StandaloneNekudah card={card} color={color} size={MARK_REFERENCE_CARD_WIDTH * GLYPH_SCALE} />
    </View>
  );
}
