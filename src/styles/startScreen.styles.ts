import { StyleSheet } from 'react-native';
import { COLORS, READER_FONT_FAMILY } from '../constants/theme';

export const startScreenStyles = StyleSheet.create({
  welcomeTitle: { fontSize: 54, fontWeight: '900', color: COLORS.red, letterSpacing: 2 },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  logo: { width: 280, height: 160 },
  deckButtonRow: { flexDirection: 'row', width: '100%', maxWidth: 460, gap: 10, marginTop: 36 },
  // Many-button decks (Letters with Nekudos) wrap into a grid instead of one row.
  deckButtonGrid: { flexWrap: 'wrap', justifyContent: 'center' },
  deckGridButton: { flex: 0, flexBasis: '30%' },
  compactLettersButton: { flex: 0, flexBasis: '47%' },
  gridScrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: 72 },
  deckButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  // Text-only menus (Nekudos, words) stay as tall as the letters page's buttons,
  // which get their height from a big label plus a caption: 105px on a phone.
  uniformDeckButtonHeight: { minHeight: 105 },
  deckButtonLabel: { fontSize: 32, fontFamily: READER_FONT_FAMILY },
  // Word labels like "Easy" or "11 - 20" are wider than "ABC", so they're smaller to stay on one line.
  wordDeckButtonLabel: { fontSize: 26 },
  // Three word labels share the row's width, so "Medium" and "11 - 20" need a little less.
  narrowWordDeckButtonLabel: { fontSize: 22 },
  deckButtonCaption: { fontSize: 15, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  // Long names like "Chataf Pasach" wrap to two centered lines on the small grid buttons.
  gridDeckButtonLabel: { fontSize: 20, textAlign: 'center', lineHeight: 24 },
  // Two-word labels like "Three Letters" wrap centered instead of truncating.
  wrappingDeckButtonLabel: { textAlign: 'center', lineHeight: 28 },
  // The options sit together in one panel, below the deck buttons and the same width.
  optionsPanel: {
    width: '100%',
    maxWidth: 460,
    marginTop: 28,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.switchTrackOff,
    backgroundColor: COLORS.white,
  },
  optionsDivider: { height: 1, marginHorizontal: 16, backgroundColor: COLORS.switchTrackOff },
});
