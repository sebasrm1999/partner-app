import { View } from 'react-native';

import { useSystemPicker } from '@/shared/hooks/use-system-picker';

import { TimeChips } from './time-chips';

type Props = {
  /** HH:mm, or null without a time. */
  value: string | null;
  onChange: (value: string | null) => void;
};

/** Optional time, as a chip. */
export function TimeField({ value, onChange }: Readonly<Props>) {
  const { picker, toggle, close } = useSystemPicker('time', value, onChange);
  return (
    <View>
      <TimeChips
        onClear={() => {
          close();
          onChange(null);
        }}
        onPress={toggle}
        value={value}
      />
      {picker}
    </View>
  );
}
