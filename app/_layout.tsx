import { Stack } from 'expo-router';
import { DeckProvider } from '../context/DeckContext';

export default function RootLayout() {
  return (
    <DeckProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="decks/[id]"
          options={{ headerShown: true, title: 'Deckdetails' }}
        />
        <Stack.Screen
          name="cards/[id]"
          options={{ headerShown: true, title: 'Kaartdetails' }}
        />
      </Stack>
    </DeckProvider>
  );
}