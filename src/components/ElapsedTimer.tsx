import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { elapsedTimerStyles } from '../styles/elapsedTimer.styles';
import { formatElapsedClock, formatElapsedDuration } from '../utils';

const TICK_INTERVAL_MS = 250;

// Ticks on its own so the rest of the play screen doesn't re-render every second.
// While paused (pausedAt set) the clock holds at the moment of pausing.
export function ElapsedTimer({ roundStartTime, pausedAt }: { roundStartTime: number; pausedAt: number | null }) {
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    if (pausedAt !== null) return;
    // Catch up right away after a resume instead of waiting for the first tick.
    const catchUpId = setTimeout(() => setCurrentTime(Date.now()), 0);
    const intervalId = setInterval(() => setCurrentTime(Date.now()), TICK_INTERVAL_MS);
    return () => {
      clearTimeout(catchUpId);
      clearInterval(intervalId);
    };
  }, [pausedAt]);

  const elapsedMs = Math.max(0, (pausedAt ?? currentTime) - roundStartTime);

  return (
    <View style={elapsedTimerStyles.container} accessibilityLabel={`Time: ${formatElapsedDuration(elapsedMs)}`}>
      <Ionicons name="stopwatch" size={22} color={COLORS.ink} />
      <Text style={elapsedTimerStyles.text}>{formatElapsedClock(elapsedMs)}</Text>
    </View>
  );
}
