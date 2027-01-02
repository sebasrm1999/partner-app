import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { useSystemPicker } from '@/shared/hooks/use-system-picker';
import { useTheme } from '@/shared/hooks/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';

type Props = {
  mode: 'date' | 'time';
  label: string;
  /** How the screen reader names the button that empties it. */
  clearLabel: string;
  icon: { ios: SFSymbol; android: AndroidSymbol };
  /** YYYY-MM-DD or HH:mm, or null when empty. */
  value: string | null;
  /** How the value is shown. */
  text: string;
  onChange: (value: string | null) => void;
};

/** Row of a card with an optional date or time. */
export function PickerRow({
  mode,
  label,
  clearLabel,
  icon,
  value,
  text,
  onChange,
}: Readonly<Props>) {
  const { textSecondary } = useTheme();
  const { picker, toggle, close } = useSystemPicker(mode, value, onChange);
  return (
    <View className="px-4">
      <View className="min-h-[54px] flex-row items-center">
        <Pressable
          accessibilityLabel={`${label}, ${value ? text : 'agregar'}`}
          accessibilityRole="button"
          className="min-h-[54px] flex-1 flex-row items-center gap-3 active:opacity-70"
          onPress={toggle}
        >
          <SymbolView name={{ ...icon, web: icon.android }} size={22} tintColor={textSecondary} />
          <AppText className="flex-1">{label}</AppText>
          <AppText className="font-semibold" tone="strong">
            {value ? text : 'Agregar'}
          </AppText>
        </Pressable>
        {value ? (
          <View className="-mr-3">
            <IconButton
              android="close"
              ios="xmark"
              label={clearLabel}
              onPress={() => {
                close();
                onChange(null);
              }}
              size={20}
            />
          </View>
        ) : null}
      </View>
      {picker}
    </View>
  );
}
