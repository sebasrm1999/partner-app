import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

export type SystemPickerProps = {
  mode: 'date' | 'time';
  value: Date;
  onChange: (value: Date) => void;
  onClose: () => void;
};

const isDialog = Platform.OS === 'android';

/** Picker of the phone: a dialog on Android, and a wheel or a calendar in place on iOS. */
export function SystemPicker({ mode, value, onChange, onClose }: Readonly<SystemPickerProps>) {
  const inPlace = mode === 'time' ? 'spinner' : 'inline';
  return (
    <DateTimePicker
      display={isDialog ? 'default' : inPlace}
      is24Hour
      mode={mode}
      onDismiss={onClose}
      onValueChange={(_event, date) => {
        if (isDialog) {
          onClose();
        }
        onChange(date);
      }}
      testID={`${mode}-picker`}
      value={value}
    />
  );
}
