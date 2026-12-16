import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { HOME_ICON_SIZE, homeIconButtonStyles } from '../styles/homeIconButton.styles';
import { startScreenStyles } from '../styles/startScreen.styles';
import { settingsMenuStyles } from '../styles/settingsMenu.styles';
import { subjectMenuStyles } from '../styles/subjectMenu.styles';
import { GlowPressable } from './GlowPressable';
import { ToggleRow } from './ToggleRow';

// The gear next to the home button, and the settings menu it opens: the timer,
// redo, and sound toggles that used to sit on the home screens.
export function SettingsMenu({
  cardNoun,
  isTimedModeEnabled,
  onTimedModeChange,
  isAutoRedoEnabled,
  onAutoRedoChange,
  isSoundEnabled,
  onSoundChange,
}: {
  cardNoun: string;
  isTimedModeEnabled: boolean;
  onTimedModeChange: (isEnabled: boolean) => void;
  isAutoRedoEnabled: boolean;
  onAutoRedoChange: (isEnabled: boolean) => void;
  isSoundEnabled: boolean;
  onSoundChange: (isEnabled: boolean) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const capitalizedCardNoun = cardNoun.charAt(0).toUpperCase() + cardNoun.slice(1);

  return (
    <View>
      {isOpen && (
        <Pressable
          style={subjectMenuStyles.backdrop}
          onPress={() => setIsOpen(false)}
          accessibilityLabel="Close settings"
        />
      )}
      <GlowPressable
        onPress={() => setIsOpen(!isOpen)}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Settings"
        accessibilityState={{ expanded: isOpen }}
        glowColor={COLORS.ink}
        style={homeIconButtonStyles.button}
      >
        <Ionicons name="settings" size={HOME_ICON_SIZE} color={COLORS.ink} />
      </GlowPressable>
      {isOpen && (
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
        </View>
      )}
    </View>
  );
}
