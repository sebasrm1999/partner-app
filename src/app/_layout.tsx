import '@/global.css';

import { useFonts } from 'expo-font';
import { NavigationBar } from 'expo-navigation-bar';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Platform, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { useSession } from '@/features/auth';
import { useCouple } from '@/features/couple';
import { TodoReminders } from '@/features/todos';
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

// Opening a screen over the tabs unmounts their Android view, and they blink when it comes
// back. They stay mounted under a transparent screen (ours are opaque, so nothing shows).
// Only on Android: on iOS it would disable the swipe to go back.
const overTabs = Platform.OS === 'android' ? ({ presentation: 'transparentModal' } as const) : {};

const openTodo = (id: string) => router.push({ pathname: '/todo/[id]', params: { id } });

/**
 * Which screens exist depends on the session and the couple. When the current one
 * stops existing (the partner joins, the user signs out), `redirectTo` opens instead.
 */
function RootNavigator() {
  const session = useSession();
  const { status } = session;
  const couple = useCouple();

  if (status === 'loading') {
    // The splash screen stays visible until AnimatedSplashOverlay hides it.
    return null;
  }
  return (
    <>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === 'signedIn'} redirectTo="sign-in">
          {/* A new user starts by inviting; the tabs open once there is a code to wait for. */}
          <Stack.Protected guard={couple.status !== 'none'} redirectTo="invite">
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="todo/[id]" options={overTabs} />
            <Stack.Screen name="tags" options={overTabs} />
          </Stack.Protected>
          <Stack.Protected guard={couple.status !== 'linked'} redirectTo="(tabs)">
            <Stack.Screen name="invite" />
            <Stack.Screen name="join" />
          </Stack.Protected>
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'} redirectTo="(tabs)">
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
          <Stack.Screen name="reset-password" />
        </Stack.Protected>
      </Stack>
      {session.status === 'signedIn' && 'couple' in couple ? (
        <TodoReminders coupleId={couple.couple.id} onOpen={openTodo} userId={session.user.id} />
      ) : null}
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
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <RootNavigator />
            </KeyboardProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </PaletteProvider>
    </AppProviders>
  );
}
