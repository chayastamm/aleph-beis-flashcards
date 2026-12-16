import { View } from 'react-native';

// Standalone chirik and cholam are both a single dot on an invisible carrier, so
// on their own they look identical. These cards draw the dot with a thin
// rectangle as the letter placeholder, sitting where the vowel sits on a letter:
// chirik centered below, cholam above the rectangle's left edge.
export function RectanglePlaceholderMark({
  mark,
  color,
  height,
}: {
  mark: 'chirik' | 'cholam';
  color: string;
  height: number;
}) {
  const rectWidth = height * 0.14;
  const rectHeight = height * 0.8;
  const dotSize = height * 0.15;
  const width = height * 0.5;
  const isChirik = mark === 'chirik';
  const cholamOverhang = dotSize * 0.7;
  const rectLeft = (width - rectWidth + (isChirik ? 0 : cholamOverhang)) / 2;
  return (
    <View accessible accessibilityLabel={mark === 'chirik' ? 'Chirik' : 'Cholam'} style={{ width, height }}>
      <View
        style={{
          position: 'absolute',
          left: rectLeft,
          ...(isChirik ? { top: 0 } : { bottom: 0 }),
          width: rectWidth,
          height: rectHeight,
          borderWidth: Math.max(0.75, height * 0.014),
          borderColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left:
            isChirik
              ? rectLeft + rectWidth / 2 - dotSize / 2
              : rectLeft - cholamOverhang,
          ...(isChirik ? { bottom: 0 } : { top: 0 }),
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
