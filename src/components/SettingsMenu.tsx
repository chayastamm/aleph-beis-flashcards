import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { HOME_ICON_SIZE, homeIconButtonStyles } from '../styles/homeIconButton.styles';
import { startScreenStyles } from '../styles/startScreen.styles';
import { settingsMenuStyles } from '../styles/settingsMenu.styles';
import { subjectMenuStyles } from '../styles/subjectMenu.styles';
import { GlowPressable } from './GlowPressable';
import { ToggleRow } from './ToggleRow';

// iOS fires a synthetic click at the tap point right after touchend. Without this
// guard the same tap toggles the menu twice: it opens, then instantly closes.
const DOUBLE_FIRE_GUARD_MS = 500;

// The gear next to the home button. Its menu is SettingsMenuPanel, rendered at the
// app root so it can float at the screen's left edge with a full-screen backdrop.
export function SettingsMenu({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  const lastToggleAt = useRef(0);
  const handleToggle = () => {
    const now = Date.now();
    if (now - lastToggleAt.current < DOUBLE_FIRE_GUARD_MS) return;
    lastToggleAt.current = now;
    onToggle();
  };

  return (
    <GlowPressable
      onPress={handleToggle}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Settings"
      accessibilityState={{ expanded: isOpen }}
      glowColor={COLORS.ink}
      style={homeIconButtonStyles.button}
    >
      <Ionicons name="settings" size={HOME_ICON_SIZE} color={COLORS.ink} />
    </GlowPressable>
  );
}

// Rendered at the app root so the settings backdrop covers the whole screen
// (a tap anywhere outside closes it) and the menu floats all the way to the left.
export function SettingsMenuPanel({
  cardNoun,
  isTimedModeEnabled,
  onTimedModeChange,
  isAutoRedoEnabled,
  onAutoRedoChange,
  isSoundEnabled,
  onSoundChange,
  areEnglishTitlesEnabled,
  onEnglishTitlesChange,
  onClose,
}: {
  cardNoun: string;
  isTimedModeEnabled: boolean;
  onTimedModeChange: (isEnabled: boolean) => void;
  isAutoRedoEnabled: boolean;
  onAutoRedoChange: (isEnabled: boolean) => void;
  isSoundEnabled: boolean;
  onSoundChange: (isEnabled: boolean) => void;
  areEnglishTitlesEnabled: boolean;
  onEnglishTitlesChange: (isEnabled: boolean) => void;
  onClose: () => void;
}) {
  const capitalizedCardNoun = cardNoun.charAt(0).toUpperCase() + cardNoun.slice(1);

  return (
    <>
      <Pressable style={settingsMenuStyles.backdrop} onPress={onClose} accessibilityLabel="Close settings" />
      <View accessibilityRole="menu" style={[subjectMenuStyles.menu, settingsMenuStyles.menu]}>
        <ToggleRow
          iconName="stopwatch"
          label="Timed Mode"
          isEnabled={isTimedModeEnabled}
          onChange={onTimedModeChange}
          style={settingsMenuStyles.row}
        />
        <View style={startScreenStyles.optionsDivider} />
        <ToggleRow
          iconName="repeat"
          label={`Automatically Redo Missed ${capitalizedCardNoun}`}
          isEnabled={isAutoRedoEnabled}
          onChange={onAutoRedoChange}
          style={settingsMenuStyles.row}
        />
        <View style={startScreenStyles.optionsDivider} />
        <ToggleRow
          iconName={isSoundEnabled ? 'volume-high' : 'volume-mute'}
          label="Sound Effects"
          isEnabled={isSoundEnabled}
          onChange={onSoundChange}
          style={settingsMenuStyles.row}
        />
        <View style={startScreenStyles.optionsDivider} />
        <ToggleRow
          iconName="text"
          label="English titles for Letters/Nekudos"
          isEnabled={areEnglishTitlesEnabled}
          onChange={onEnglishTitlesChange}
          style={settingsMenuStyles.row}
        />
      </View>
    </>
  );
}
