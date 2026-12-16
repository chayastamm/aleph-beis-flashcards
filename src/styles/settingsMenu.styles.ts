import { StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { HOME_ICON_SIZE, SCREEN_TOP_INSET } from './homeIconButton.styles';

export const settingsMenuStyles = StyleSheet.create({
  // Drops from the gear, wide enough for the longest toggle label.
  menu: {
    position: 'absolute',
    top: HOME_ICON_SIZE + 14,
    left: 0,
    zIndex: 12,
    minWidth: 320,
    paddingVertical: 4,
    transformOrigin: 'top left',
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
