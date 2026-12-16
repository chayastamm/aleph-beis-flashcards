import { StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export const toggleRowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 },
  // Muted so it reads as a label for the row, not a separate button.
  icon: { opacity: 0.6 },
  // Wraps on narrow phones but doesn't stretch: the switch sits right after the label.
  label: { flexShrink: 1, fontSize: 18, fontWeight: '800', color: COLORS.ink },
  switchWrapper: { pointerEvents: 'none' },
});

// The "on" color matches the label text.
export const SWITCH_TRACK_COLORS = { false: COLORS.switchTrackOff, true: COLORS.ink };
export const SWITCH_THUMB_ON_COLOR = COLORS.blue;
