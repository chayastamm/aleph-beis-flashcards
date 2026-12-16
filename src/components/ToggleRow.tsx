import { ComponentProps } from 'react';
import { Pressable, StyleProp, Switch, Text, View, ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { SWITCH_THUMB_ON_COLOR, SWITCH_TRACK_COLORS, toggleRowStyles } from '../styles/toggleRow.styles';

// One row of the home-screen options: a small icon, a label, and a switch.
// The whole row is the control, so tapping the icon or label flips the switch too.
export function ToggleRow({
  iconName,
  label,
  isEnabled,
  onChange,
  style,
}: {
  iconName: ComponentProps<typeof Ionicons>['name'];
  label: string;
  isEnabled: boolean;
  onChange: (isEnabled: boolean) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={() => onChange(!isEnabled)}
      role="switch"
      aria-label={label}
      aria-checked={isEnabled}
      style={[toggleRowStyles.row, style]}
    >
      <Ionicons name={iconName} size={22} color={COLORS.ink} style={toggleRowStyles.icon} />
      <Text style={toggleRowStyles.label}>{label}</Text>
      {/* The row handles taps and accessibility, so the switch itself is display-only. */}
      <View style={toggleRowStyles.switchWrapper} aria-hidden>
        <Switch
          value={isEnabled}
          onValueChange={onChange}
          trackColor={SWITCH_TRACK_COLORS}
          thumbColor={isEnabled ? SWITCH_THUMB_ON_COLOR : COLORS.white}
          // Web ignores thumbColor when on and falls back to a default green; this prop isn't in the native types.
          {...{ activeThumbColor: SWITCH_THUMB_ON_COLOR }}
        />
      </View>
    </Pressable>
  );
}
