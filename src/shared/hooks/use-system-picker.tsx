import { format, parse } from 'date-fns';
import { useState } from 'react';
import { Platform } from 'react-native';

import { SystemPicker } from '@/shared/ui/system-picker';

const PATTERNS = { date: 'yyyy-MM-dd', time: 'HH:mm' };

/** Today, and at the next hour. */
function suggestion() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0);
  return date;
}

/** Opens the picker of the phone for a YYYY-MM-DD or an HH:mm. Render `picker` anywhere. */
export function useSystemPicker(
  mode: 'date' | 'time',
  value: string | null,
  onChange: (value: string) => void,
) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  const change = (date: Date) => onChange(format(date, PATTERNS[mode]));

  const toggle = () => {
    // Outside Android the picker already shows a value, which has to count without touching it.
    if (Platform.OS !== 'android' && !isOpen && !value) {
      change(suggestion());
    }
    setIsOpen(!isOpen);
  };

  const picker = isOpen ? (
    <SystemPicker
      mode={mode}
      onChange={change}
      onClose={close}
      value={value ? parse(value, PATTERNS[mode], new Date()) : suggestion()}
    />
  ) : null;

  return { picker, toggle, close };
}
