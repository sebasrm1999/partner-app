import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

type Mode = 'list' | 'calendar';

const MODES: { value: Mode; label: string; ios: SFSymbol; android: AndroidSymbol }[] = [
  { value: 'list', label: 'Ver como lista', ios: 'list.bullet', android: 'format_list_bulleted' },
  { value: 'calendar', label: 'Ver en calendario', ios: 'calendar', android: 'calendar_today' },
];

type Props = { mode: Mode; onChange: (mode: Mode) => void };

export function ModeSwitch({ mode, onChange }: Readonly<Props>) {
  const { text, onPrimary } = useTheme();
  return (
    <View
      accessibilityLabel="Vista"
      accessibilityRole="radiogroup"
      className="flex-row gap-0.5 rounded-[17px] bg-surface-selected p-[3px]"
    >
      {MODES.map(({ value, label, ios, android }) => {
        const isSelected = value === mode;
        return (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            className={`h-11 w-11 items-center justify-center rounded-[14px] active:opacity-70 ${isSelected ? 'bg-primary' : ''}`}
            key={value}
            onPress={() => onChange(value)}
          >
            <SymbolView
              name={{ ios, android, web: android }}
              size={22}
              tintColor={isSelected ? onPrimary : text}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
