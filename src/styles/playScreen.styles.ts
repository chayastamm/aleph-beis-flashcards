import { StyleSheet } from 'react-native';
import { COLORS, FLASHCARD_FONT_FAMILY, READER_FONT_FAMILY } from '../constants/theme';
import { HOME_ICON_SIZE, SCREEN_TOP_INSET } from './homeIconButton.styles';

export const playScreenStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    // The same top inset as the floating icon bar, one icon tall: the counter's
    // overlay centers it level with the icons, above the progress bar.
    paddingTop: SCREEN_TOP_INSET,
    height: SCREEN_TOP_INSET + HOME_ICON_SIZE,
  },
  // Centers the card counter in the icon band no matter what the sides hold.
  progressCenter: {
    position: 'absolute',
    top: SCREEN_TOP_INSET,
    height: HOME_ICON_SIZE,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressButton: { flexDirection: 'row', alignItems: 'center', gap: 2, flexShrink: 0, minHeight: 36, paddingVertical: 4, paddingHorizontal: 10 },
  // An outline hints that the counter can be tapped to pick fewer cards.
  progressButtonTappable: { borderRadius: 16, borderWidth: 2, borderColor: COLORS.switchTrackOff },
  progressText: { fontSize: 22, lineHeight: 26, fontWeight: '800', color: COLORS.ink, fontVariant: ['tabular-nums'] },
  // Pause (timed mode only) on the left, End early on the right.
  subHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 10 },
  smallPillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  smallPillText: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  pausedPanel: { alignItems: 'center', gap: 16 },
  pausedTitle: { fontSize: 44, fontWeight: '900', color: COLORS.ink },
  resumeButton: { backgroundColor: COLORS.blue },
  pausedHint: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  // Keeps the footer's space so nothing jumps, but hides it and ignores taps.
  hiddenWhilePaused: { opacity: 0, pointerEvents: 'none' },
  progressTrack: {
    height: 10,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 5,
    backgroundColor: COLORS.progressTrack,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.green, borderRadius: 5 },

  card: {
    borderRadius: 32,
    // Keeps full-card fills (like the gold and silver shine) inside the rounded corners.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    borderWidth: 4,
    borderColor: COLORS.ink,
  },
  cardText: {
    fontFamily: FLASHCARD_FONT_FAMILY,
    includeFontPadding: false,
    // Some Hebrew marks extend outside the letter's advance. A tightly measured
    // Text view can clip them on Android, even when there is space on the card.
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  titledGlyph: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  englishText: {
    fontFamily: READER_FONT_FAMILY,
    fontSize: 24,
    lineHeight: 30,
  },
  englishTitle: {
    marginHorizontal: 8,
    marginBottom: 16,
    textAlign: 'center',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  compactFooter: { justifyContent: 'space-between', paddingHorizontal: 16 },
  footerItem: { alignItems: 'center' },
  skipPosition: { position: 'absolute', left: 0, right: 0, bottom: 15, alignItems: 'center' },
  skipButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  skipPressed: { opacity: 0.8 },
  skipText: { color: '#676767', fontSize: 20, lineHeight: 28 },
  footerLabel: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
  tryAgainLabel: { color: COLORS.red },
  gotItLabel: { color: COLORS.ink },
  tryAgainButton: { backgroundColor: COLORS.red },
  gotItButton: { backgroundColor: COLORS.green },
});
