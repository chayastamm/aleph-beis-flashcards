import { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { countStepperRowStyles } from '../styles/countStepperRow.styles';
import { toggleRowStyles } from '../styles/toggleRow.styles';
import { GlowPressable } from './GlowPressable';

// One row of the start-screen options for word decks: how many words a round deals.
// Word rounds start right away at this count; the player changes it here, not in a prompt.
export function CountStepperRow({
  iconName,
  label,
  count,
  minCount,
  maxCount,
  onChange,
}: {
  iconName: ComponentProps<typeof Ionicons>['name'];
  label: string;
  count: number;
  minCount: number;
  maxCount: number;
  onChange: (count: number) => void;
}) {
  const isSmallest = count <= minCount;
  const isLargest = count >= maxCount;
  return (
    <View style={toggleRowStyles.row}>
      <Ionicons name={iconName} size={22} color={COLORS.ink} style={toggleRowStyles.icon} />
      <Text style={toggleRowStyles.label}>{label}</Text>
      <View style={countStepperRowStyles.stepper}>
        <GlowPressable
          onPress={() => onChange(Math.max(minCount, count - 1))}
          disabled={isSmallest}
          accessibilityRole="button"
          accessibilityLabel="Fewer"
          glowColor={COLORS.ink}
          style={[countStepperRowStyles.stepButton, isSmallest && countStepperRowStyles.disabled]}
        >
          <Ionicons name="remove" size={22} color={COLORS.white} />
        </GlowPressable>
        <Text style={countStepperRowStyles.count} accessibilityLiveRegion="polite">
          {count}
        </Text>
        <GlowPressable
          onPress={() => onChange(Math.min(maxCount, count + 1))}
          disabled={isLargest}
          accessibilityRole="button"
          accessibilityLabel="More"
          glowColor={COLORS.ink}
          style={[countStepperRowStyles.stepButton, isLargest && countStepperRowStyles.disabled]}
        >
          <Ionicons name="add" size={22} color={COLORS.white} />
        </GlowPressable>
      </View>
    </View>
  );
}
