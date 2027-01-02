import { format, parse } from 'date-fns';

import { useTheme } from '@/shared/hooks/use-theme';

import type { SystemPickerProps } from './system-picker';

/** The native picker does not exist in the browser, which has its own. */
export function SystemPicker({ mode, value, onChange }: Readonly<SystemPickerProps>) {
  const { text } = useTheme();
  const pattern = mode === 'time' ? 'HH:mm' : 'yyyy-MM-dd';
  return (
    <input
      aria-label={mode === 'time' ? 'Hora' : 'Fecha'}
      onChange={({ target }) => {
        if (target.value) {
          onChange(parse(target.value, pattern, new Date()));
        }
      }}
      style={{ height: 44, border: 0, background: 'transparent', color: text, font: 'inherit' }}
      type={mode}
      value={format(value, pattern)}
    />
  );
}
