import { useEffect, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Confetti } from '../components/Confetti';
import { RectanglePlaceholderMark } from '../components/RectanglePlaceholderMark';
import { GlowPressable } from '../components/GlowPressable';
import { DeckType } from '../constants/decks';
import { COLORS } from '../constants/theme';
import { commonStyles } from '../styles/common.styles';
import { finishScreenStyles } from '../styles/finishScreen.styles';
import { formatElapsedDuration, getCompletionCards, getFlashcardTextColor, getRectanglePlaceholderMark, getTextColorOn, hasHebrewText, isStandaloneMark, isWordDeck } from '../utils';

export function FinishScreen({
  cardNoun,
  deckType,
  roundCards,
  deckCards,
  skippedCards,
  endedEarlyFromCount,
  missedCards,
  elapsedMs,
  onPlayAgain,
  onPracticeMissed,
  onHome,
  onScrollChange,
}: {
  // Plural word for the cards, e.g. "letters" or "words".
  cardNoun: string;
  // The round's deck. Word decks show only the right-count, no per-card chips.
  deckType: DeckType;
  // The cards played this round. When it was ended early, only the ones done before stopping.
  roundCards: string[];
  // The deck's full card set. On a retry round, cards outside it were already right in an earlier round.
  deckCards: string[];
  // Cards taken out of the round unplayed, so they're left out of the results.
  skippedCards: string[];
  // How many cards the round had when it was ended early, or null if it was played to the end.
  endedEarlyFromCount: number | null;
  // Null when auto-redo is on, since every card ends up correct.
  missedCards: string[] | null;
  // Null when timed mode is off.
  elapsedMs: number | null;
  onPlayAgain: () => void;
  onPracticeMissed: () => void;
  onHome: () => void;
  // Reports whether the results are scrolled, so the top bar can show its background.
  onScrollChange?: (isScrolled: boolean) => void;
}) {
  const roundCardCount = roundCards.length;
  const isHebrewDeck = deckCards.some(hasHebrewText);
  const hasMissedCards = missedCards !== null && missedCards.length > 0;
  // Word decks report only how many were right; the per-card chips stay hidden.
  const showResultsChips = hasMissedCards && !isWordDeck(deckType);
  // Under half right gets a gentler cheer.
  const isLowScore = missedCards !== null && missedCards.length > roundCardCount / 2;
  const trophyEntrance = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.spring(trophyEntrance, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
  }, [trophyEntrance]);

  return (
    <View style={commonStyles.fill}>
      <Confetti />
      <ScrollView
        contentContainerStyle={finishScreenStyles.scrollContent}
        onScroll={(event) => onScrollChange?.(event.nativeEvent.contentOffset.y > 8)}
        scrollEventThrottle={32}
      >
        <Animated.Text
          style={[
            finishScreenStyles.trophy,
            hasMissedCards && finishScreenStyles.trophySmall,
            { transform: [{ scale: trophyEntrance.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }] },
          ]}
        >
          🏆
        </Animated.Text>
        <Text style={finishScreenStyles.title}>{isLowScore ? 'Nice try!' : 'Great job!'}</Text>
        <Text style={finishScreenStyles.scoreText}>
          {missedCards !== null
            ? `You got ${roundCardCount - missedCards.length}/${roundCardCount} right!`
            : endedEarlyFromCount !== null
              ? `You did ${roundCardCount} of ${endedEarlyFromCount} ${cardNoun}!`
              : `You did all ${roundCardCount} ${cardNoun}!`}
        </Text>
        {missedCards !== null && endedEarlyFromCount !== null && (
          <Text style={finishScreenStyles.endedEarlyText}>
            You stopped after {roundCardCount} of {endedEarlyFromCount} {cardNoun}.
          </Text>
        )}
        {elapsedMs !== null && (
          <Text style={finishScreenStyles.finishTimeText}>
            {endedEarlyFromCount !== null ? 'You played for' : 'You finished in'} {formatElapsedDuration(elapsedMs)}!
          </Text>
        )}
        {hasMissedCards && (
          <>
            {showResultsChips && (
              <View style={[finishScreenStyles.cardResults, isHebrewDeck && finishScreenStyles.cardResultsRtl]}>
                {getCompletionCards(deckCards, skippedCards).map((card) => {
                  const isMissed = missedCards.includes(card);
                  const rectanglePlaceholderMark = getRectanglePlaceholderMark(card);
                  const chipTextColor = getFlashcardTextColor();
                  return (
                    <View
                      key={card}
                      accessibilityLabel={`${card}, ${isMissed ? 'wrong' : 'right'}`}
                      style={[
                        finishScreenStyles.cardResultChip,
                        isMissed ? finishScreenStyles.missedChip : finishScreenStyles.correctChip,
                      ]}
                    >
                      {rectanglePlaceholderMark ? (
                        <RectanglePlaceholderMark
                          mark={rectanglePlaceholderMark}
                          color={chipTextColor}
                          height={18}
                        />
                      ) : (
                        <Text
                          style={[
                            finishScreenStyles.cardResultText,
                            { color: chipTextColor },
                            isStandaloneMark(card) && finishScreenStyles.standaloneMarkChipText,
                          ]}
                        >
                          {card}
                        </Text>
                      )}
                      <Ionicons name={isMissed ? 'close' : 'checkmark'} size={16} color={chipTextColor} />
                    </View>
                );
              })}
            </View>
            )}
            <GlowPressable
              onPress={onPracticeMissed}
              accessibilityRole="button"
              glowColor={COLORS.red}
              style={finishScreenStyles.practiceMissedButton}
            >
              <Ionicons name="repeat" size={28} color={COLORS.white} />
              <Text style={finishScreenStyles.practiceMissedLabel}>
                Practice the {missedCards.length} I missed
              </Text>
            </GlowPressable>
          </>
        )}
        <View style={finishScreenStyles.navigationButtons}>
          <GlowPressable
            onPress={onHome}
            accessibilityLabel="Home"
            glowColor={COLORS.yellow}
            style={[commonStyles.roundButton, finishScreenStyles.homeButton]}
          >
            <Ionicons name="home" size={52} color={getTextColorOn(COLORS.yellow)} />
          </GlowPressable>
          <GlowPressable
            onPress={onPlayAgain}
            accessibilityLabel="Play again"
            glowColor={COLORS.blue}
            style={[commonStyles.roundButton, finishScreenStyles.playAgainButton]}
          >
            <Ionicons name="refresh" size={52} color={COLORS.white} />
          </GlowPressable>
        </View>
      </ScrollView>
    </View>
  );
}
