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
const MARK_REFERENCE_CARD_WIDTH = 84;
const MARK_AREA_HEIGHT = MARK_REFERENCE_CARD_WIDTH / CARD_ASPECT_RATIO;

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
        <Text
          style={{
            fontFamily: FLASHCARD_FONT_FAMILY,
            includeFontPadding: false,
            color,
            fontSize: layout.fontSize,
            lineHeight: layout.lineHeight,
            alignSelf: 'stretch',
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
