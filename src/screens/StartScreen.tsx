import { useEffect, useState } from 'react';
import { Animated, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { COLORS } from '../constants/theme';
import { GlowPressable } from '../components/GlowPressable';
import { SubjectLogo } from '../components/SubjectLogo';
import { DeckType, Subject } from '../constants/decks';
import { commonStyles } from '../styles/common.styles';
import { startScreenStyles } from '../styles/startScreen.styles';
import { NekudahButtonMark } from '../components/NekudahButtonMark';
import { getReaderFontFamily, getStandaloneNekudahForDeck, getSubjectOption } from '../utils';

const LOGO_PULSE_SCALE = 1.06;
const LOGO_PULSE_DURATION_MS = 800;

export function StartScreen({
  subject,
  onSelectDeck,
  onScrollChange,
}: {
  subject: Subject;
  onSelectDeck: (deckType: DeckType) => void;
  // Reports whether the menu is scrolled, so the top bar can show its background.
  onScrollChange?: (isScrolled: boolean) => void;
}) {
  const { deckOptions } = getSubjectOption(subject);
  const { width } = useWindowDimensions();
  const hasCompactLettersGrid = subject === 'letters' && width < 370;
  // Every menu labels its decks in ink: it beats white on average contrast across
  // the button colors, and one color reads calmer than a per-button white/black mix.
  const deckTextColor = COLORS.ink;
  const logoScale = useState(() => new Animated.Value(1))[0];

  // A menu that can't scroll is never scrolled.
  useEffect(() => {
    if (!hasCompactLettersGrid && deckOptions.length <= 4) onScrollChange?.(false);
  }, [deckOptions.length, hasCompactLettersGrid, onScrollChange]);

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
      <View style={[startScreenStyles.deckButtonRow, (isDeckGrid || hasCompactLettersGrid) && startScreenStyles.deckButtonGrid]}>
        {deckOptions.map(({ deckType, label, caption, accessibilityLabel, color }) => {
          // Letters with Nekudos buttons show the nekudah the way its flashcards
          // draw it, centered, with rectangle placeholders for the dot marks.
          const buttonMark = getStandaloneNekudahForDeck(deckType);
          return (
            <GlowPressable
              key={deckType}
              onPress={() => onSelectDeck(deckType)}
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              glowColor={color}
              style={[
                startScreenStyles.deckButton,
                isDeckGrid ? startScreenStyles.deckGridButton : startScreenStyles.uniformDeckButtonHeight,
                hasCompactLettersGrid && startScreenStyles.compactLettersButton,
                { backgroundColor: color },
              ]}
            >
              {buttonMark !== null ? (
                <NekudahButtonMark card={buttonMark} color={deckTextColor} />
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
                    { color: deckTextColor, fontFamily: getReaderFontFamily(label) },
                  ]}
                >
                  {label}
                </Text>
              )}
              {caption && (
                <Text style={[startScreenStyles.deckButtonCaption, { color: deckTextColor }]}>{caption}</Text>
              )}
            </GlowPressable>
          );
        })}
      </View>
    </>
  );
  // The scroll report drives the top bar's background; the icons themselves sit in the bar.
  if (isDeckGrid || hasCompactLettersGrid) {
    return (
      <View style={commonStyles.fill}>
        <ScrollView
          style={commonStyles.fill}
          contentContainerStyle={startScreenStyles.gridScrollContent}
          onScroll={(event) => onScrollChange?.(event.nativeEvent.contentOffset.y > 8)}
          scrollEventThrottle={32}
        >
          {body}
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={commonStyles.centeredContent}>
      {body}
    </View>
  );
}
