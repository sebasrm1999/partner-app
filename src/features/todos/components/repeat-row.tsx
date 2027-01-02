import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';
import { AppText } from '@/shared/ui/app-text';
import { Choices } from '@/shared/ui/choices';
import { IconButton } from '@/shared/ui/icon-button';

import { describeLongDay } from '../domain/calendar';
import {
  describeRepeat,
  type Frequency,
  MAX_EVERY,
  nextDueDate,
  type Repeat,
  unitOptions,
} from '../domain/repeat';

type Props = {
  value: Repeat | null;
  dueDate: string;
  today: string;
  onChange: (value: Repeat | null) => void;
};

/** How often it repeats, if it does. */
export function RepeatRow({ value, dueDate, today, onChange }: Readonly<Props>) {
  const { textSecondary } = useTheme();
  // It counts from the date that it has now.
  const change = (frequency: Frequency) => onChange({ ...frequency, from: dueDate });

  return (
    <View className="px-4">
      <View className="min-h-[54px] flex-row items-center gap-3">
        <SymbolView
          name={{ ios: 'repeat', android: 'repeat', web: 'repeat' }}
          size={22}
          tintColor={textSecondary}
        />
        <AppText className="flex-1">Repetir</AppText>
        {value ? (
          <View className="-mr-3 flex-row items-center">
            <AppText className="font-semibold" tone="strong">
              {describeRepeat(value)}
            </AppText>
            <IconButton
              android="close"
              ios="xmark"
              label="No repetir"
              onPress={() => onChange(null)}
              size={20}
            />
          </View>
        ) : (
          <Pressable
            accessibilityLabel="Repetir, agregar"
            accessibilityRole="button"
            className="h-11 justify-center active:opacity-70"
            hitSlop={{ left: 24 }}
            onPress={() => change({ every: 1, unit: 'week' })}
          >
            <AppText className="font-semibold" tone="strong">
              Agregar
            </AppText>
          </Pressable>
        )}
      </View>
      {value ? (
        <View className="gap-2.5 pb-4">
          <View className="flex-row items-center">
            <AppText className="flex-1" variant="label">
              Cada
            </AppText>
            <IconButton
              android="remove"
              ios="minus"
              label="Menos"
              onPress={() => change({ ...value, every: Math.max(1, value.every - 1) })}
            />
            <AppText accessibilityLiveRegion="polite" className="w-9 text-center" variant="label">
              {value.every}
            </AppText>
            <IconButton
              android="add"
              ios="plus"
              label="Más"
              onPress={() => change({ ...value, every: Math.min(MAX_EVERY, value.every + 1) })}
            />
          </View>
          <Choices
            label="Cada cuánto"
            onChange={(unit) => change({ ...value, unit })}
            options={unitOptions(value.every)}
            value={value.unit}
          />
          <AppText tone="muted" variant="caption">
            {`Al completarlo se crea el siguiente, para el ${describeLongDay(
              nextDueDate(dueDate, value, today),
              today,
            )
              .replace(/^.* · /, '')
              .toLowerCase()}.`}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
