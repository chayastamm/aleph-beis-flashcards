import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardCountPicker } from '../components/CardCountPicker';
import { ElapsedTimer } from '../components/ElapsedTimer';
import { GlowPressable } from '../components/GlowPressable';
import { StandaloneNekudah } from '../components/StandaloneNekudah';
import { Subject } from '../constants/decks';
import { WORD_ROUND_MAX_COUNT, WORD_ROUND_MIN_COUNT } from '../constants/sightWords';
import { COLORS } from '../constants/theme';
import { commonStyles } from '../styles/common.styles';
import { playScreenStyles } from '../styles/playScreen.styles';
import {
  getCardColor,
  getCardSize,
  getCardTextSize,
  getEnglishFlashcardTitle,
  getFlashcardTextColor,
  getTextColorOn,
} from '../utils';



export function PlayScreen({
  subject,
  cardNoun,
  areEnglishTitlesEnabled,
  isWordDeck,
  remainingCards,
  totalCardCount,
  roundStartTime,
  pausedAt,
  onGotIt,
  onTryAgain,
  onSkip,
  onPause,
  onResume,
  onEndEarly,
  onChangeCardCount,
}: {
  subject: Subject;
  areEnglishTitlesEnabled: boolean;
  // Plural word for the cards, e.g. "letters".
  cardNoun: string;
  // Word decks can grow or shrink the round from the counter's picker; other decks only shrink.
  isWordDeck: boolean;
  remainingCards: string[];
  totalCardCount: number;
  // Null when timed mode is off.
  roundStartTime: number | null;
  // When the timed round was paused, or null while it's running.
  pausedAt: number | null;
  onGotIt: () => void;
  onTryAgain: () => void;
  onSkip: () => void;
  onPause: () => void;
  onResume: () => void;
  onEndEarly: () => void;
  onChangeCardCount: (cardCount: number) => void;
}) {
  const currentCard = remainingCards[0];
  const cardColor = getCardColor(currentCard);
  const cardTextColor = getFlashcardTextColor();
  const completedCardCount = totalCardCount - remainingCards.length;
  const isPaused = roundStartTime !== null && pausedAt !== null;
  // The round can shrink down to the cards already done plus the one showing.
  const minCardCount = completedCardCount + 1;
  // Word decks always open the picker: their words-per-round count lives here, not on the menu.
  const canPickFewerCards = minCardCount < totalCardCount;
  const canChangeCardCount = isWordDeck || canPickFewerCards;
  const [isCardCountPickerOpen, setIsCardCountPickerOpen] = useState(false);
  const cardEntrance = useState(() => new Animated.Value(0))[0];

  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const safeAreaInsets = useSafeAreaInsets();
  const cardSize = getCardSize(windowWidth, windowHeight, safeAreaInsets);
  const cardTextSize = getCardTextSize(currentCard, cardSize.width);
  const showStandaloneNekudah = subject === 'nekudos';
  const englishTitle = areEnglishTitlesEnabled ? getEnglishFlashcardTitle(subject, currentCard) : undefined;
  const glyph = showStandaloneNekudah ? (
    <StandaloneNekudah card={currentCard} color={cardTextColor} size={cardSize.width * 0.9} />
  ) : (
    <Text style={[playScreenStyles.cardText, cardTextSize, { color: cardTextColor }]}>{currentCard}</Text>
  );

  // Animate each new card in. Keyed on the deck array (new on every tap), so a lone repeated card still animates.
  useEffect(() => {
    cardEntrance.setValue(0);
    Animated.spring(cardEntrance, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [remainingCards, cardEntrance]);

  return (
    <View style={commonStyles.fill}>
      <View style={playScreenStyles.header}>
        {/* Tapping the counter lets the player choose how many cards to play. It is absolutely centered
            in the icon band: level with the home, settings, and menu icons above the progress bar.
            box-none lets taps through to whatever sits beside it. */}
        <View pointerEvents="box-none" style={playScreenStyles.progressCenter}>
        <GlowPressable
          onPress={() => setIsCardCountPickerOpen(true)}
          disabled={!canChangeCardCount}
          accessibilityRole="button"
          accessibilityLabel={`Card ${completedCardCount + 1} of ${totalCardCount}${canChangeCardCount ? `. Change how many ${cardNoun}` : ''}`}
          glowColor={COLORS.ink}
          style={[playScreenStyles.progressButton, canChangeCardCount && playScreenStyles.progressButtonTappable]}
        >
          <Text style={playScreenStyles.progressText}>
            {completedCardCount + 1} / {totalCardCount}
          </Text>
          {canChangeCardCount && <Ionicons name="chevron-down" size={18} color={COLORS.ink} />}
        </GlowPressable>
        </View>
      </View>
      <View style={playScreenStyles.progressTrack}>
        <View
          style={[playScreenStyles.progressFill, { width: `${(completedCardCount / totalCardCount) * 100}%` }]}
        />
      </View>
      {/* Pause on the left, the timer in the middle, End early on the right. */}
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
        {roundStartTime !== null && <ElapsedTimer roundStartTime={roundStartTime} pausedAt={pausedAt} />}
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
          {englishTitle ? (
            <>
              <View style={playScreenStyles.titledGlyph}>{glyph}</View>
              <Text style={[playScreenStyles.englishText, playScreenStyles.englishTitle, { color: cardTextColor }]}>{englishTitle}</Text>
            </>
          ) : glyph}
        </Animated.View>
        )}
      </View>

      <View style={[
        playScreenStyles.footer,
        windowWidth < 370 && playScreenStyles.compactFooter,
        isPaused && playScreenStyles.hiddenWhilePaused,
      ]}>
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
        <View pointerEvents="box-none" style={playScreenStyles.skipPosition}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip"
            onPress={onSkip}
            disabled={isPaused}
            style={({ pressed }) => [playScreenStyles.skipButton, pressed && playScreenStyles.skipPressed]}
          >
            <Text style={[playScreenStyles.englishText, playScreenStyles.skipText]}>Skip</Text>
          </Pressable>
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
          // Never fewer than the cards already played: word decks floor at their
          // usual minimum or the played count, whichever is higher.
          minCount={isWordDeck ? Math.max(WORD_ROUND_MIN_COUNT, minCardCount) : minCardCount}
          maxCount={isWordDeck ? WORD_ROUND_MAX_COUNT : totalCardCount}
          defaultCount={totalCardCount}
          allowMaxCount={isWordDeck}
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
