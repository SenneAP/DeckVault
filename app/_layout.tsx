import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DeckProvider } from '../context/DeckContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function RootStack() {
  const { isDark, colors } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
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
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <DeckProvider>
        <RootStack />
      </DeckProvider>
    </ThemeProvider>
  );
}