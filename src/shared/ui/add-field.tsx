import { SymbolView } from 'expo-symbols';
import { Pressable, TextInput, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

type Props = {
  label: string;
  /** What the button does, for screen readers. */
  action: string;
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  maxLength: number;
};

/** Field with a button to add what was typed. It keeps the keyboard open to add more. */
export function AddField({
  label,
  action,
  value,
  onChangeText,
  onSubmit,
  maxLength,
}: Readonly<Props>) {
  const { onPrimary } = useTheme();
  return (
    <View className="h-14 flex-row items-center gap-2 rounded-card border border-border bg-surface pl-4 pr-1.5">
      <TextInput
        accessibilityLabel={label}
        className="h-full flex-1 font-sans text-[17px] text-text placeholder:text-text-muted web:outline-none"
        maxLength={maxLength}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={label}
        submitBehavior="submit"
        value={value}
      />
      <Pressable
        accessibilityLabel={action}
        accessibilityRole="button"
        className="h-11 w-11 items-center justify-center rounded-2xl bg-primary active:opacity-70"
        onPress={onSubmit}
      >
        <SymbolView
          name={{ ios: 'plus', android: 'add', web: 'add' }}
          size={24}
          tintColor={onPrimary}
        />
      </Pressable>
    </View>
  );
}
