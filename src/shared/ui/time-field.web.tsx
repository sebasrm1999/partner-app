import { View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

import type { TimeFieldProps } from './time-field';

/** The native picker does not exist in the browser, which has its own. */
export function TimeField({ value, onChange }: Readonly<TimeFieldProps>) {
  const { text } = useTheme();
  return (
    <View className="h-11 self-start rounded-2xl bg-surface-selected px-4">
      <input
        aria-label="Hora"
        onChange={({ target }) => onChange(target.value || null)}
        style={{
          height: '100%',
          border: 0,
          background: 'transparent',
          color: text,
          font: 'inherit',
        }}
        type="time"
        value={value ?? ''}
      />
    </View>
  );
}
