import { describe, expect, test } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { playScreenStyles } from '../src/styles/playScreen.styles';

describe('flashcard glyph layout', () => {
  test('centers text in the full card width so overhanging nekudos are not clipped', () => {
    // The Kriah font's tzairai extends past the advance of ו and ר. Do not
    // shrink the native Text box to the measured advance of the string.
    expect(StyleSheet.flatten(playScreenStyles.cardText)).toMatchObject({
      alignSelf: 'stretch',
      textAlign: 'center',
    });
  });

  test('a title does not shrink the available width for the glyph', () => {
    expect(StyleSheet.flatten(playScreenStyles.titledGlyph)).toMatchObject({
      alignSelf: 'stretch',
    });
  });
});
