import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';
import { Pressable } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

type Props = {
  label: string;
  ios: SFSymbol;
  android: AndroidSymbol;
  onPress: () => void;
  size?: number;
  /** Fills the button, to show that something is on. */
  isActive?: boolean;
  /** Only for buttons that open something in place. */
  isExpanded?: boolean;
};

/** Button with only an icon. `label` is for screen readers. */
export function IconButton({
  label,
  ios,
  android,
  onPress,
  size = 24,
  isActive = false,
  isExpanded,
}: Readonly<Props>) {
  const { text, onPrimary } = useTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      className={`h-11 w-11 items-center justify-center rounded-2xl active:opacity-70 ${isActive ? 'bg-primary' : ''}`}
      onPress={onPress}
    >
      <SymbolView
        name={{ ios, android, web: android }}
        size={size}
        tintColor={isActive ? onPrimary : text}
      />
    </Pressable>
  );
}
