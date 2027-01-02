import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parse } from 'date-fns';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { TimeChips } from './time-chips';

const TIME = 'HH:mm';

export type TimeFieldProps = {
  /** HH:mm, or null without a time. */
  value: string | null;
  onChange: (value: string | null) => void;
};

function nextHour() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0);
  return date;
}

/** Optional time, chosen with the picker of the phone: a dialog on Android, a wheel on iOS. */
export function TimeField({ value, onChange }: Readonly<TimeFieldProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const isDialog = Platform.OS === 'android';

  const toggle = () => {
    // The wheel already shows a time, so that one has to count without touching it.
    if (!isDialog && !isOpen && !value) {
      onChange(format(nextHour(), TIME));
    }
    setIsOpen(!isOpen);
  };

  return (
    <View>
      <TimeChips
        onClear={() => {
          setIsOpen(false);
          onChange(null);
        }}
        onPress={toggle}
        value={value}
      />
      {isOpen ? (
        <DateTimePicker
          display={isDialog ? 'default' : 'spinner'}
          is24Hour
          mode="time"
          onDismiss={() => setIsOpen(false)}
          onValueChange={(_event, date) => {
            if (isDialog) {
              setIsOpen(false);
            }
            onChange(format(date, TIME));
          }}
          testID="time-picker"
          value={value ? parse(value, TIME, new Date()) : nextHour()}
        />
      ) : null}
    </View>
  );
}
