import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { cardCountPickerStyles } from '../styles/cardCountPicker.styles';
import { GlowPressable } from './GlowPressable';

const QUICK_PICK_COUNTS = [5, 10, 15, 20, 25, 30, 40, 50];

// Lets the player pick a number of cards for the round, from minCount up to maxCount.
// Mid-round it only shrinks the round: it opens at the current size and the top count
// stays off the quick picks and the confirm button, since picking it changes nothing.
// At the start of a word round (allowMaxCount) the top count is a real choice.
export function CardCountPicker({
  cardNoun,
  minCount,
  maxCount,
  defaultCount = maxCount,
  allowMaxCount = false,
  onPick,
  onClose,
}: {
  cardNoun: string;
  minCount: number;
  maxCount: number;
  defaultCount?: number;
  allowMaxCount?: boolean;
  onPick: (cardCount: number) => void;
  onClose: () => void;
}) {
  const [cardCount, setCardCount] = useState(defaultCount);
  const quickPicks = QUICK_PICK_COUNTS.filter(
    (count) => count >= minCount && (allowMaxCount ? count <= maxCount : count < maxCount),
  );
  const isSmallest = cardCount <= minCount;
  const isLargest = cardCount >= maxCount;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={cardCountPickerStyles.backdrop} onPress={onClose} accessibilityLabel="Close">
        {/* Taps inside the panel shouldn't reach the backdrop and close it. */}
        <Pressable style={cardCountPickerStyles.panel} onPress={() => {}} accessible={false}>
          <Text style={cardCountPickerStyles.title}>How many {cardNoun}?</Text>
          <View style={cardCountPickerStyles.stepper}>
            <GlowPressable
              onPress={() => setCardCount(Math.max(minCount, cardCount - 1))}
              disabled={isSmallest}
              accessibilityRole="button"
              accessibilityLabel="Fewer"
              glowColor={COLORS.ink}
              style={[cardCountPickerStyles.stepButton, isSmallest && cardCountPickerStyles.disabled]}
            >
              <Ionicons name="remove" size={32} color={COLORS.white} />
            </GlowPressable>
            <Text style={cardCountPickerStyles.count} accessibilityLiveRegion="polite">
              {cardCount}
            </Text>
            <GlowPressable
              onPress={() => setCardCount(Math.min(maxCount, cardCount + 1))}
              disabled={isLargest}
              accessibilityRole="button"
              accessibilityLabel="More"
              glowColor={COLORS.ink}
              style={[cardCountPickerStyles.stepButton, isLargest && cardCountPickerStyles.disabled]}
            >
              <Ionicons name="add" size={32} color={COLORS.white} />
            </GlowPressable>
          </View>
          {quickPicks.length > 0 && (
            <View style={cardCountPickerStyles.quickPicks}>
              {quickPicks.map((count) => (
                <GlowPressable
                  key={count}
                  onPress={() => setCardCount(count)}
                  accessibilityRole="button"
                  accessibilityLabel={`${count} ${cardNoun}`}
                  accessibilityState={{ selected: count === cardCount }}
                  glowColor={COLORS.blue}
                  style={[cardCountPickerStyles.quickPick, count === cardCount && cardCountPickerStyles.quickPickSelected]}
                >
                  <Text
                    style={[
                      cardCountPickerStyles.quickPickText,
                      count === cardCount && cardCountPickerStyles.quickPickTextSelected,
                    ]}
                  >
                    {count}
                  </Text>
                </GlowPressable>
              ))}
            </View>
          )}
          <Text style={cardCountPickerStyles.hint}>
            {allowMaxCount
              ? `More ${cardNoun} join the round; fewer are skipped at random.`
              : 'The rest are skipped at random.'}
          </Text>
          <View style={cardCountPickerStyles.actions}>
            <GlowPressable
              onPress={onClose}
              accessibilityRole="button"
              glowColor={COLORS.ink}
              style={[cardCountPickerStyles.actionButton, cardCountPickerStyles.cancelButton]}
            >
              <Text style={cardCountPickerStyles.cancelText}>Cancel</Text>
            </GlowPressable>
            <GlowPressable
              onPress={() => onPick(cardCount)}
              disabled={isLargest && !allowMaxCount}
              accessibilityRole="button"
              glowColor={COLORS.blue}
              style={[
                cardCountPickerStyles.actionButton,
                cardCountPickerStyles.confirmButton,
                isLargest && !allowMaxCount && cardCountPickerStyles.disabled,
              ]}
            >
              <Text style={cardCountPickerStyles.confirmText}>Play {cardCount}</Text>
            </GlowPressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
