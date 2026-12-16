import { useEffect, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { CountStepperRow } from '../components/CountStepperRow';
import { GlowPressable } from '../components/GlowPressable';
import { HomeIconButton } from '../components/HomeIconButton';
import { SubjectLogo } from '../components/SubjectLogo';
import { ToggleRow } from '../components/ToggleRow';
import { DeckType, Subject } from '../constants/decks';
import {
  WORD_ROUND_DEFAULT_COUNT,
  WORD_ROUND_MAX_COUNT,
  WORD_ROUND_MIN_COUNT,
} from '../constants/sightWords';
import { COLORS } from '../constants/theme';
import { commonStyles } from '../styles/common.styles';
import { homeIconButtonStyles } from '../styles/homeIconButton.styles';
import { startScreenStyles } from '../styles/startScreen.styles';
import { NekudahButtonMark } from '../components/NekudahButtonMark';
import { getReaderFontFamily, getStandaloneNekudahForDeck, getSubjectOption, isWordDeck } from '../utils';

const LOGO_PULSE_SCALE = 1.06;
const LOGO_PULSE_DURATION_MS = 800;

export function StartScreen({
  onHome,
  subject,
  onSelectDeck,
  isTimedModeEnabled,
  onTimedModeChange,
  isAutoRedoEnabled,
  onAutoRedoChange,
  isSoundEnabled,
  onSoundChange,
}: {
  onHome: () => void;
  subject: Subject;
  onSelectDeck: (deckType: DeckType, cardCount?: number) => void;
  isTimedModeEnabled: boolean;
  onTimedModeChange: (isEnabled: boolean) => void;
  isAutoRedoEnabled: boolean;
  onAutoRedoChange: (isEnabled: boolean) => void;
  isSoundEnabled: boolean;
  onSoundChange: (isEnabled: boolean) => void;
}) {
  const { cardNoun, deckOptions } = getSubjectOption(subject);
  // Every menu labels its decks in ink: it beats white on average contrast across
  // the button colors, and one color reads calmer than a per-button white/black mix.
  const deckTextColor = () => COLORS.ink;
  const capitalizedCardNoun = cardNoun.charAt(0).toUpperCase() + cardNoun.slice(1);
  const logoScale = useState(() => new Animated.Value(1))[0];
  // Word decks start right away at this count; the player changes it in the options below.
  const [wordRoundCount, setWordRoundCount] = useState(WORD_ROUND_DEFAULT_COUNT);
  // Short Words and Long Words are all word decks, so they get the round-size option.
  const isWordSubject = deckOptions.every((option) => isWordDeck(option.deckType));

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: LOGO_PULSE_SCALE,
          duration: LOGO_PULSE_DURATION_MS,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, { toValue: 1, duration: LOGO_PULSE_DURATION_MS, useNativeDriver: true }),
      ]),
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [logoScale]);

  // More than a rowful of deck buttons (Letters with Nekudos) wraps into a grid.
  const isDeckGrid = deckOptions.length > 4;
  const body = (
    <>
      <Text style={startScreenStyles.welcomeTitle}>WELCOME!</Text>
      <Text style={startScreenStyles.subtitle}>Select a deck of flashcards to begin.</Text>
      <Animated.View style={{ transform: [{ scale: logoScale }] }}>
        <SubjectLogo subject={subject} style={startScreenStyles.logo} />
      </Animated.View>
      <View style={[startScreenStyles.deckButtonRow, isDeckGrid && startScreenStyles.deckButtonGrid]}>
        {deckOptions.map(({ deckType, label, caption, accessibilityLabel, color }) => {
          // Letters with Nekudos buttons show the nekudah the way its flashcards
          // draw it, centered, with rectangle placeholders for the dot marks.
          const buttonMark = getStandaloneNekudahForDeck(deckType);
          return (
            <GlowPressable
              key={deckType}
              onPress={() => (isWordDeck(deckType) ? onSelectDeck(deckType, wordRoundCount) : onSelectDeck(deckType))}
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              glowColor={color}
              style={[startScreenStyles.deckButton, isDeckGrid && startScreenStyles.deckGridButton, { backgroundColor: color }]}
            >
              {buttonMark !== null ? (
                <NekudahButtonMark card={buttonMark} color={deckTextColor()} />
              ) : (
                <Text
                  numberOfLines={isDeckGrid || !caption ? 2 : 1}
                  adjustsFontSizeToFit={!isDeckGrid}
                  style={[
                    startScreenStyles.deckButtonLabel,
                    !caption && startScreenStyles.wordDeckButtonLabel,
                    !caption && deckOptions.length >= 3 && startScreenStyles.narrowWordDeckButtonLabel,
                    isDeckGrid && startScreenStyles.gridDeckButtonLabel,
                    !caption && startScreenStyles.wrappingDeckButtonLabel,
                    { color: deckTextColor(), fontFamily: getReaderFontFamily(label) },
                  ]}
                >
                  {label}
                </Text>
              )}
              {caption && (
                <Text style={[startScreenStyles.deckButtonCaption, { color: deckTextColor() }]}>{caption}</Text>
              )}
            </GlowPressable>
          );
        })}
      </View>
      <View style={startScreenStyles.optionsPanel}>
        {isWordSubject && (
          <>
            <CountStepperRow
              iconName="layers"
              label={`${capitalizedCardNoun} Per Round`}
              count={wordRoundCount}
              minCount={WORD_ROUND_MIN_COUNT}
              maxCount={WORD_ROUND_MAX_COUNT}
              onChange={setWordRoundCount}
            />
            <View style={startScreenStyles.optionsDivider} />
          </>
        )}
        <ToggleRow
          iconName="repeat"
          label={`Automatically Redo Missed ${capitalizedCardNoun}`}
          isEnabled={isAutoRedoEnabled}
          onChange={onAutoRedoChange}
        />
        <View style={startScreenStyles.optionsDivider} />
        <ToggleRow
          iconName="stopwatch"
          label="Timed Mode"
          isEnabled={isTimedModeEnabled}
          onChange={onTimedModeChange}
        />
        <View style={startScreenStyles.optionsDivider} />
        <ToggleRow
          iconName={isSoundEnabled ? 'volume-high' : 'volume-mute'}
          label="Sound Effects"
          isEnabled={isSoundEnabled}
          onChange={onSoundChange}
        />
      </View>
    </>
  );
  // The home button sits outside the scrolling content so it stays put on tall menus.
  if (isDeckGrid) {
    return (
      <View style={commonStyles.fill}>
        <ScrollView style={commonStyles.fill} contentContainerStyle={startScreenStyles.gridScrollContent}>
          {body}
        </ScrollView>
        <HomeIconButton onPress={onHome} style={homeIconButtonStyles.topLeftCorner} />
      </View>
    );
  }
  return (
    <View style={commonStyles.centeredContent}>
      {body}
      <HomeIconButton onPress={onHome} style={homeIconButtonStyles.topLeftCorner} />
    </View>
  );
}
