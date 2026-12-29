import '@/global.css';

import { useFonts } from 'expo-font';
import { NavigationBar } from 'expo-navigation-bar';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { useSession } from '@/features/auth';
import { AppProviders } from '@/providers/app-providers';
import { appFonts } from '@/shared/theme/fonts';
import { Colors } from '@/shared/theme/theme';
import { AnimatedSplashOverlay } from '@/shared/ui/animated-icon';
import { PaletteProvider } from '@/shared/ui/palette-provider';

SplashScreen.preventAutoHideAsync();

// What shows behind the screens, for example under the system bars.
const navigationThemes = {
  light: {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: Colors.light.background },
  },
  dark: { ...DarkTheme, colors: { ...DarkTheme.colors, background: Colors.dark.background } },
};

/** Shows the tabs only with a session, and the sign-in screen only without one. */
function RootNavigator() {
  const { status } = useSession();

  if (status === 'loading') {
    // The splash screen stays visible until AnimatedSplashOverlay hides it.
    return null;
  }
  return (
    <>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === 'signedIn'}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts(appFonts);

  // If the font fails to load, go on with the system one instead of blocking the app.
  if (!fontsLoaded && !fontError) {
    return null;
  }
  return (
    <AppProviders>
      <PaletteProvider>
        <ThemeProvider value={navigationThemes[colorScheme === 'dark' ? 'dark' : 'light']}>
          {/* The app draws behind both bars; this only picks the color of their icons. */}
          <StatusBar style="auto" />
          <NavigationBar style="auto" />
          <KeyboardProvider>
            <RootNavigator />
          </KeyboardProvider>
        </ThemeProvider>
      </PaletteProvider>
    </AppProviders>
  );
}
