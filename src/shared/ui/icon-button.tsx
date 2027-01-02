import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';
import { Pressable } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

type Props = {
  label: string;
  ios: SFSymbol;
  android: AndroidSymbol;
  onPress: () => void;
  size?: number;
};

/** Button with only an icon. `label` is for screen readers. */
export function IconButton({ label, ios, android, onPress, size = 24 }: Readonly<Props>) {
  const { text } = useTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="h-11 w-11 items-center justify-center active:opacity-70"
      onPress={onPress}
    >
      <SymbolView name={{ ios, android, web: android }} size={size} tintColor={text} />
    </Pressable>
  );
}
