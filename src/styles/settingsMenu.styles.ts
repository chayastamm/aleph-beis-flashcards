import { StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { HOME_ICON_SIZE, SCREEN_EDGE_INSET, SCREEN_TOP_INSET } from './homeIconButton.styles';

// The bar's full height: its top padding, the icon row, and its bottom padding.
// Screens that don't scroll use this to clear the floating bar entirely.
export const TOP_BAR_HEIGHT = SCREEN_TOP_INSET + HOME_ICON_SIZE + 6;

export const settingsMenuStyles = StyleSheet.create({
  // Covers the whole screen behind the open settings menu, above the other icons,
  // so a tap anywhere else closes it. Rendered at the app root, not inside the bar.
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 12 },
  // Floats at the left edge of the screen, dropping from just under the top bar.
  // Hugs its rows instead of filling a fixed width.
  menu: {
    position: 'absolute',
    top: TOP_BAR_HEIGHT + 4,
    left: SCREEN_EDGE_INSET,
    zIndex: 13,
    maxWidth: 360,
    paddingVertical: 4,
  },
  row: { paddingHorizontal: 12 },
});

export const topBarStyles = StyleSheet.create({
  // Home, settings, and the subject-menu icon share one bar. The bar's background
  // only appears once the user scrolls, so at rest the icons float over the page;
  // scrolled content flows underneath it.
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: SCREEN_TOP_INSET,
    paddingBottom: 6,
    paddingHorizontal: 20,
    zIndex: 9,
  },
  barScrolled: { backgroundColor: COLORS.background },
});
