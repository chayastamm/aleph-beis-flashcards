import { Text, View } from 'react-native';
import { FLASHCARD_FONT_FAMILY } from '../constants/theme';
import {
  CARD_ASPECT_RATIO,
  getRectanglePlaceholderMark,
  getStandaloneMarkLayout,
  RECTANGLE_PLACEHOLDER_HEIGHT_TO_SURFACE_WIDTH,
} from '../utils';
import { RectanglePlaceholderMark } from './RectanglePlaceholderMark';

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

export function NekudahButtonMark({ card, color }: { card: string; color: string }) {
  const rectangleMark = getRectanglePlaceholderMark(card);
  const layout = getStandaloneMarkLayout(card, MARK_REFERENCE_CARD_WIDTH);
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
      {rectangleMark ? (
        <RectanglePlaceholderMark
          mark={rectangleMark}
          color={color}
          height={MARK_REFERENCE_CARD_WIDTH * RECTANGLE_PLACEHOLDER_HEIGHT_TO_SURFACE_WIDTH}
        />
      ) : layout ? (
        // Absolutely positioned: the mark's line box is twice the button's height, and a
        // flex-centered box that tall lands off-center on the web. Top-left plus translate
        // centers it the same way the card's flex layout does.
        <Text
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: MARK_AREA_HEIGHT / 2 - layout.lineHeight / 2,
            fontFamily: FLASHCARD_FONT_FAMILY,
            includeFontPadding: false,
            color,
            fontSize: layout.fontSize,
            lineHeight: layout.lineHeight,
            textAlign: 'center',
            transform: [{ translateX: layout.translateX }, { translateY: layout.translateY }],
          }}
        >
          {card}
        </Text>
      ) : null}
    </View>
  );
}
