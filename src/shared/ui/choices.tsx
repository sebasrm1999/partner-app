import { Pressable, ScrollView, View } from 'react-native';

import { AppText } from './app-text';

type Props<Value> = {
  /** What is being chosen, for screen readers. */
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  /** `segments` fills the width with a few options; `chips` scrolls sideways. */
  variant?: 'segments' | 'chips';
};

/** Picks exactly one option, with all of them in view. */
export function Choices<Value extends string | null>({
  label,
  options,
  value,
  onChange,
  variant = 'segments',
}: Readonly<Props<Value>>) {
  const isChips = variant === 'chips';
  const buttons = options.map((option) => {
    const isSelected = option.value === value;
    const background = isChips ? 'bg-surface-selected' : '';
    return (
      <Pressable
        accessibilityLabel={option.label}
        accessibilityRole="radio"
        accessibilityState={{ checked: isSelected }}
        className={`h-11 items-center justify-center rounded-2xl active:opacity-70 ${isChips ? 'px-4' : 'flex-1 px-1'} ${isSelected ? 'bg-primary' : background}`}
        key={option.value ?? ''}
        onPress={() => onChange(option.value)}
      >
        <AppText numberOfLines={1} tone={isSelected ? 'onPrimary' : 'default'} variant="label">
          {option.label}
        </AppText>
      </Pressable>
    );
  });

  if (isChips) {
    return (
      <ScrollView
        accessibilityLabel={label}
        accessibilityRole="radiogroup"
        contentContainerClassName="gap-2 px-5"
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
      >
        {buttons}
      </ScrollView>
    );
  }
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="radiogroup"
      className="flex-row gap-1 rounded-card bg-surface-selected p-1"
    >
      {buttons}
    </View>
  );
}
