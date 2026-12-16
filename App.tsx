import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Andika_700Bold } from '@expo-google-fonts/andika/700Bold';
import { useFonts } from 'expo-font';
import { FrankRuhlLibre_700Bold } from '@expo-google-fonts/frank-ruhl-libre/700Bold';
import { Game } from './src/Game';

export default function App() {
  const [areFontsLoaded] = useFonts({ Andika_700Bold, FrankRuhlLibre_700Bold });
  if (!areFontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Game />
    </SafeAreaProvider>
  );
}
