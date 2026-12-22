import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Andika_700Bold } from '@expo-google-fonts/andika/700Bold';
import { useFonts } from 'expo-font';
import { Game } from './src/Game';
import { FLASHCARD_FONT_FAMILY } from './src/constants/theme';

export default function App() {
  const [areFontsLoaded] = useFonts({
    Andika_700Bold,
    [FLASHCARD_FONT_FAMILY]: require('./assets/KriahHebrew-Bold.ttf'),
  });
  if (!areFontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Game />
    </SafeAreaProvider>
  );
}
