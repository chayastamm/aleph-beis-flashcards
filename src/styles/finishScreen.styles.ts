import { StyleSheet } from 'react-native';
import { COLORS, FLASHCARD_FONT_FAMILY } from '../constants/theme';

export const finishScreenStyles = StyleSheet.create({
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  trophy: { fontSize: 140 },
  trophySmall: { fontSize: 80 },
  title: { fontSize: 44, fontWeight: '900', color: COLORS.red, marginTop: 8 },
  scoreText: { fontSize: 22, fontWeight: '700', color: COLORS.ink, marginTop: 8 },
  endedEarlyText: { fontSize: 18, fontWeight: '700', color: COLORS.ink, marginTop: 4, textAlign: 'center' },
  finishTimeText: { fontSize: 22, fontWeight: '800', color: COLORS.blue, marginTop: 8, textAlign: 'center' },

  cardResults: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    maxWidth: 460,
    marginTop: 24,
  },
  cardResultsRtl: { direction: 'rtl', justifyContent: 'flex-start', width: '100%' },
  cardResultChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  correctChip: { backgroundColor: COLORS.green },
  missedChip: { backgroundColor: COLORS.red },
  cardResultText: { fontSize: 22, fontFamily: FLASHCARD_FONT_FAMILY },
  // A lone nekudah sits at the bottom of its line box; lift it into the chip's middle.
  standaloneMarkChipText: { transform: [{ translateY: -5 }] },

  practiceMissedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 32,
    backgroundColor: COLORS.red,
    elevation: 6,
  },
  practiceMissedLabel: { fontSize: 20, fontWeight: '900', color: COLORS.white },

  navigationButtons: { flexDirection: 'row', alignItems: 'center', gap: 24, marginTop: 40 },
  // Same size as the play-again button (commonStyles.roundButton).
  homeButton: { backgroundColor: COLORS.yellow },
  playAgainButton: { backgroundColor: COLORS.blue },
});
