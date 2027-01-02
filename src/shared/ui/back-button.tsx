import { type Href, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

/** `fallback`: where to go when the app was opened directly on this screen. */
export function BackButton({ fallback }: Readonly<{ fallback: Href }>) {
  const router = useRouter();
  const { text } = useTheme();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(fallback));
  return (
    <Pressable
      accessibilityLabel="Volver"
      accessibilityRole="button"
      className="-ml-2.5 h-11 w-11 items-center justify-center active:opacity-70"
      onPress={goBack}
    >
      <SymbolView
        name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
        size={24}
        tintColor={text}
      />
    </Pressable>
  );
}
