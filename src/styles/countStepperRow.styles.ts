import { StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export const countStepperRowStyles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.ink,
  },
  count: {
    minWidth: 32,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  disabled: { opacity: 0.35 },
});
