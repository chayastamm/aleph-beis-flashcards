import { useEffect, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { GlowPressable } from '../components/GlowPressable';
import { HomeIconButton } from '../components/HomeIconButton';
import { SubjectLogo } from '../components/SubjectLogo';
import { ToggleRow } from '../components/ToggleRow';
import { DeckType, Subject } from '../constants/decks';
import { COLORS } from '../constants/theme';
import { commonStyles } from '../styles/common.styles';
import { homeIconButtonStyles } from '../styles/homeIconButton.styles';
import { startScreenStyles } from '../styles/startScreen.styles';
import { getReaderFontFamily, getSubjectOption, getTextColorOn } from '../utils';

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
  onSelectDeck: (deckType: DeckType) => void;
  isTimedModeEnabled: boolean;
  onTimedModeChange: (isEnabled: boolean) => void;
  isAutoRedoEnabled: boolean;
  onAutoRedoChange: (isEnabled: boolean) => void;
  isSoundEnabled: boolean;
  onSoundChange: (isEnabled: boolean) => void;
}) {
  const { cardNoun, deckOptions } = getSubjectOption(subject);
  // The Hebrew menus (Letters, Nekudos, Letters with Nekudos) label their decks in ink:
  // it beats white on average contrast across the button colors, and one color reads calmer.
  const isHebrewSubject = subject === 'letters' || subject === 'numbers' || subject === 'shapes';
  const deckTextColor = (color: string) => (isHebrewSubject ? COLORS.ink : getTextColorOn(color));
  const capitalizedCardNoun = cardNoun.charAt(0).toUpperCase() + cardNoun.slice(1);
  const logoScale = useState(() => new Animated.Value(1))[0];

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
        {deckOptions.map(({ deckType, label, caption, accessibilityLabel, color }) => (
          <GlowPressable
            key={deckType}
            onPress={() => onSelectDeck(deckType)}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            glowColor={color}
            style={[startScreenStyles.deckButton, isDeckGrid && startScreenStyles.deckGridButton, { backgroundColor: color }]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                startScreenStyles.deckButtonLabel,
                !caption && startScreenStyles.wordDeckButtonLabel,
                !caption && deckOptions.length >= 3 && startScreenStyles.narrowWordDeckButtonLabel,
                { color: deckTextColor(color), fontFamily: getReaderFontFamily(label) },
              ]}
            >
              {label}
            </Text>
            {caption && (
              <Text style={[startScreenStyles.deckButtonCaption, { color: deckTextColor(color) }]}>{caption}</Text>
            )}
          </GlowPressable>
        ))}
      </View>
      <View style={startScreenStyles.optionsPanel}>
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
      <HomeIconButton onPress={onHome} style={homeIconButtonStyles.topLeftCorner} />
    </>
  );
  if (isDeckGrid) {
    return (
      <ScrollView style={commonStyles.fill} contentContainerStyle={startScreenStyles.gridScrollContent}>
        {body}
      </ScrollView>
    );
  }
  return <View style={commonStyles.centeredContent}>{body}</View>;
}
