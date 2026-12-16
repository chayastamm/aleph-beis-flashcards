import { useEffect, useState } from 'react';
import { Animated, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardCountPicker } from '../components/CardCountPicker';
import { ColorCardFill } from '../components/ColorCardFill';
import { ElapsedTimer } from '../components/ElapsedTimer';
import { GlowPressable } from '../components/GlowPressable';
import { HomeIconButton } from '../components/HomeIconButton';
import { RectanglePlaceholderMark } from '../components/RectanglePlaceholderMark';
import { ShapeDrawing } from '../components/ShapeDrawing';
import { COLORS } from '../constants/theme';
import { commonStyles } from '../styles/common.styles';
import { playScreenStyles } from '../styles/playScreen.styles';
import {
  getCardColor,
  getCardDisplayName,
  getCardSize,
  getCardTextSize,
  getFlashcardTextColor,
  getRectanglePlaceholderMark,
  getStandaloneMarkLayout,
  getTextColorOn,
  isColorCard,
  isShapeCard,
} from '../utils';

const SHAPE_SIZE_TO_CARD_WIDTH = 0.78;
const REVEALED_NAME_SIZE_TO_CARD_WIDTH = 0.14;
const RECTANGLE_PLACEHOLDER_HEIGHT_TO_CARD_WIDTH = 0.75;

export function PlayScreen({
  cardNoun,
  remainingCards,
  totalCardCount,
  roundStartTime,
  pausedAt,
  hasAnswerToggle,
  onGotIt,
  onTryAgain,
  onPause,
  onResume,
  onEndEarly,
  onChangeCardCount,
  onHome,
}: {
  // Plural word for the cards, e.g. "letters".
  cardNoun: string;
  remainingCards: string[];
  totalCardCount: number;
  // Null when timed mode is off.
  roundStartTime: number | null;
  // When the timed round was paused, or null while it's running.
  pausedAt: number | null;
  // Shows a button on the card that shows and hides its name.
  hasAnswerToggle: boolean;
  onGotIt: () => void;
  onTryAgain: () => void;
  onPause: () => void;
  onResume: () => void;
  onEndEarly: () => void;
  onChangeCardCount: (cardCount: number) => void;
  onHome: () => void;
}) {
  const currentCard = remainingCards[0];
  const cardColor = getCardColor(currentCard);
  const cardTextColor = getFlashcardTextColor(currentCard, cardColor);
  const completedCardCount = totalCardCount - remainingCards.length;
  const isPaused = roundStartTime !== null && pausedAt !== null;
  // The round can shrink down to the cards already done plus the one showing.
  const minCardCount = completedCardCount + 1;
  const canPickFewerCards = minCardCount < totalCardCount;
  const [isCardCountPickerOpen, setIsCardCountPickerOpen] = useState(false);
  const cardEntrance = useState(() => new Animated.Value(0))[0];
  // The deck array the name was revealed for, so each new card (a new array on every tap) starts hidden.
  const [revealedForCards, setRevealedForCards] = useState<string[] | null>(null);
  const isCardNameRevealed = revealedForCards === remainingCards;

  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const safeAreaInsets = useSafeAreaInsets();
  const cardSize = getCardSize(windowWidth, windowHeight, safeAreaInsets);
  const cardTextSize = getCardTextSize(currentCard, cardSize.width);
  const standaloneMarkLayout = getStandaloneMarkLayout(currentCard, cardSize.width);
  const rectanglePlaceholderMark = getRectanglePlaceholderMark(currentCard);

  // Animate each new card in. Keyed on the deck array (new on every tap), so a lone repeated card still animates.
  useEffect(() => {
    cardEntrance.setValue(0);
    Animated.spring(cardEntrance, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [remainingCards, cardEntrance]);

  return (
    <View style={commonStyles.fill}>
      <View style={playScreenStyles.header}>
        <HomeIconButton onPress={onHome} style={playScreenStyles.headerSide} />
        {/* Tapping the counter lets the player choose fewer cards. */}
        <GlowPressable
          onPress={() => setIsCardCountPickerOpen(true)}
          disabled={!canPickFewerCards}
          accessibilityRole="button"
          accessibilityLabel={`Card ${completedCardCount + 1} of ${totalCardCount}${canPickFewerCards ? `. Change how many ${cardNoun}` : ''}`}
          glowColor={COLORS.ink}
          style={[playScreenStyles.progressButton, canPickFewerCards && playScreenStyles.progressButtonTappable]}
        >
          <Text style={playScreenStyles.progressText}>
            {completedCardCount + 1} / {totalCardCount}
          </Text>
          {canPickFewerCards && <Ionicons name="chevron-down" size={18} color={COLORS.ink} />}
        </GlowPressable>
        <View style={[playScreenStyles.headerSide, playScreenStyles.headerRightSide]}>
          {roundStartTime !== null && <ElapsedTimer roundStartTime={roundStartTime} pausedAt={pausedAt} />}
        </View>
      </View>
      <View style={playScreenStyles.progressTrack}>
        <View
          style={[playScreenStyles.progressFill, { width: `${(completedCardCount / totalCardCount) * 100}%` }]}
        />
      </View>
      <View style={playScreenStyles.subHeader}>
        {roundStartTime !== null ? (
          <GlowPressable
            onPress={isPaused ? onResume : onPause}
            accessibilityRole="button"
            accessibilityLabel={isPaused ? 'Resume' : 'Pause'}
            glowColor={COLORS.ink}
            style={playScreenStyles.smallPillButton}
          >
            <Ionicons name={isPaused ? 'play' : 'pause'} size={16} color={COLORS.ink} />
            <Text style={playScreenStyles.smallPillText}>{isPaused ? 'Resume' : 'Pause'}</Text>
          </GlowPressable>
        ) : (
          <View />
        )}
        <GlowPressable
          onPress={onEndEarly}
          accessibilityRole="button"
          accessibilityLabel="End early"
          glowColor={COLORS.ink}
          style={playScreenStyles.smallPillButton}
        >
          <Ionicons name="flag" size={16} color={COLORS.ink} />
          <Text style={playScreenStyles.smallPillText}>End early</Text>
        </GlowPressable>
      </View>

      <View style={commonStyles.centeredContent}>
        {/* While paused the card is hidden, so the timer can't be gamed by looking ahead. */}
        {isPaused ? (
          <View style={playScreenStyles.pausedPanel}>
            <Text style={playScreenStyles.pausedTitle}>Paused</Text>
            <GlowPressable
              onPress={onResume}
              accessibilityRole="button"
              accessibilityLabel="Resume"
              glowColor={COLORS.blue}
              style={[commonStyles.roundButton, playScreenStyles.resumeButton]}
            >
              <Ionicons name="play" size={52} color={COLORS.white} />
            </GlowPressable>
            <Text style={playScreenStyles.pausedHint}>Tap to keep going</Text>
          </View>
        ) : (
        <Animated.View
          style={[
            playScreenStyles.card,
            {
              width: cardSize.width,
              height: cardSize.height,
              backgroundColor: cardColor,
              opacity: cardEntrance,
              transform: [
                { scale: cardEntrance.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                { rotate: cardEntrance.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '0deg'] }) },
              ],
            },
          ]}
        >
          {isColorCard(currentCard) ? (
            <ColorCardFill colorCard={currentCard} />
          ) : isShapeCard(currentCard) ? (
            <ShapeDrawing shape={currentCard} size={cardSize.width * SHAPE_SIZE_TO_CARD_WIDTH} />
          ) : rectanglePlaceholderMark ? (
            <RectanglePlaceholderMark
              mark={rectanglePlaceholderMark}
              color={cardTextColor}
              height={cardSize.width * RECTANGLE_PLACEHOLDER_HEIGHT_TO_CARD_WIDTH}
            />
          ) : (
            <Text
              style={[
                playScreenStyles.cardText,
                {
                  color: cardTextColor,
                  fontSize: standaloneMarkLayout?.fontSize ?? cardTextSize.fontSize,
                  lineHeight: standaloneMarkLayout?.lineHeight ?? cardTextSize.lineHeight,
                },
                standaloneMarkLayout && {
                  alignSelf: 'stretch',
                  textAlign: 'center',
                  transform: [
                    { translateX: standaloneMarkLayout.translateX },
                    { translateY: standaloneMarkLayout.translateY },
                  ],
                },
              ]}
            >
              {currentCard}
            </Text>
          )}
          {isCardNameRevealed && (
            <Text
              style={[
                playScreenStyles.revealedCardName,
                {
                  color: cardTextColor,
                  fontSize: cardSize.width * REVEALED_NAME_SIZE_TO_CARD_WIDTH,
                },
              ]}
            >
              {getCardDisplayName(currentCard)}
            </Text>
          )}
          {hasAnswerToggle && (
            <GlowPressable
              onPress={() => setRevealedForCards(isCardNameRevealed ? null : remainingCards)}
              accessibilityLabel={isCardNameRevealed ? 'Hide answer' : 'Show answer'}
              glowColor={COLORS.ink}
              style={playScreenStyles.answerToggle}
            >
              <Ionicons name={isCardNameRevealed ? 'eye-off' : 'eye'} size={26} color={COLORS.ink} />
            </GlowPressable>
          )}
        </Animated.View>
        )}
      </View>

      <View style={[playScreenStyles.footer, isPaused && playScreenStyles.hiddenWhilePaused]}>
        <View style={playScreenStyles.footerItem}>
          <Text style={[playScreenStyles.footerLabel, playScreenStyles.tryAgainLabel]}>
            Try Again!
          </Text>
          <GlowPressable
            onPress={onTryAgain}
            accessibilityLabel="Try again"
            glowColor={COLORS.red}
            style={[commonStyles.roundButton, playScreenStyles.tryAgainButton]}
          >
            <Ionicons name="close" size={56} color={COLORS.white} />
          </GlowPressable>
        </View>
        <View style={playScreenStyles.footerItem}>
          <Text style={[playScreenStyles.footerLabel, playScreenStyles.gotItLabel]}>Got it!</Text>
          <GlowPressable
            onPress={onGotIt}
            accessibilityLabel="Got it"
            glowColor={COLORS.green}
            style={[commonStyles.roundButton, playScreenStyles.gotItButton]}
          >
            <Ionicons name="checkmark" size={56} color={getTextColorOn(COLORS.green)} />
          </GlowPressable>
        </View>
      </View>

      {isCardCountPickerOpen && (
        <CardCountPicker
          cardNoun={cardNoun}
          minCount={minCardCount}
          maxCount={totalCardCount}
          onPick={(cardCount) => {
            setIsCardCountPickerOpen(false);
            onChangeCardCount(cardCount);
          }}
          onClose={() => setIsCardCountPickerOpen(false)}
        />
      )}
    </View>
  );
}
