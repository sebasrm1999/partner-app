import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

import { AppText } from './app-text';

type Props = { value: string | null; onPress: () => void; onClear: () => void };

/** The chosen time with a button to remove it, or a button to add one. */
export function TimeChips({ value, onPress, onClear }: Readonly<Props>) {
  const { text } = useTheme();
  return (
    <View className="flex-row gap-2">
      <Pressable
        accessibilityLabel={value ? `Cambiar hora, ${value}` : 'Agregar hora'}
        accessibilityRole="button"
        className={`h-11 justify-center rounded-2xl px-4 active:opacity-70 ${value ? 'bg-primary' : 'bg-surface-selected'}`}
        onPress={onPress}
      >
        <AppText tone={value ? 'onPrimary' : 'default'} variant="label">
          {value ?? 'Agregar hora'}
        </AppText>
      </Pressable>
      {value ? (
        <Pressable
          accessibilityLabel="Quitar hora"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-2xl bg-surface-selected active:opacity-70"
          onPress={onClear}
        >
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={20}
            tintColor={text}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
