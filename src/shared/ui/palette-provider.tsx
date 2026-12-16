import { useColorScheme, vars } from 'nativewind';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { themeVariables } from '@/shared/theme/theme-variables';

/**
 * Sets the palette CSS variables for the current color scheme (system by default),
 * so classes like `bg-background` or `text-primary-strong` switch with dark mode.
 */
export function PaletteProvider({ children }: Readonly<PropsWithChildren>) {
  const { colorScheme } = useColorScheme();
  return (
    <View className="flex-1" style={vars(themeVariables(colorScheme))}>
      {children}
    </View>
  );
}
