// High-contrast primary toy palette.
export const COLORS = {
  red: '#FF4B4B',
  yellow: '#FFD166',
  green: '#06D6A0',
  blue: '#118AB2',
  background: '#F8F9FA',
  ink: '#073B4C', // dark text/outlines
  white: '#FFFFFF',
  switchTrackOff: '#CED4DA',
  progressTrack: '#E2E6EA',
} as const;

// Cards and confetti cycle through these.
export const CARD_COLORS = [COLORS.red, COLORS.yellow, COLORS.green, COLORS.blue];

// Andika is designed for early readers: distinct I/l and the a/g shapes kids learn to write.
export const READER_FONT_FAMILY = 'Andika_700Bold';

// All flashcard text uses Frank Ruhl Libre, including Hebrew vowel points and final
// forms: Chaya's pick - a clear traditional typeface whose yud and vav have real
// letterform shape instead of Arimo's plain straight strokes.
export const FLASHCARD_FONT_FAMILY = 'FrankRuhlLibre_700Bold';
