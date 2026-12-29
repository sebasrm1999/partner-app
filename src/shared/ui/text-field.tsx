import { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from './app-text';

type Props = Omit<
  TextInputProps,
  'accessibilityLabel' | 'className' | 'secureTextEntry' | 'style'
> & {
  label: string;
  hint?: string;
  /** Replaces the hint and highlights the field. */
  error?: string | null;
  /** Hides the text and adds a button to show it. */
  password?: boolean;
};

export function TextField({
  label,
  hint,
  error,
  password = false,
  onFocus,
  onBlur,
  ...inputProps
}: Readonly<Props>) {
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  // One pixel less padding with the thicker border, so the text does not move.
  const outline =
    isFocused || error ? 'border-2 border-primary-strong pl-[15px]' : 'border border-border pl-4';

  return (
    <View className="gap-2">
      <AppText variant="label">{label}</AppText>
      <View className={`h-[52px] flex-row items-center rounded-card bg-surface ${outline}`}>
        <TextInput
          accessibilityHint={hint}
          accessibilityLabel={label}
          className="h-full flex-1 pr-4 font-sans text-[17px] text-text placeholder:text-text-muted web:outline-none"
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          secureTextEntry={password && !isVisible}
          {...inputProps}
        />
        {password ? (
          <Pressable
            accessibilityLabel={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityRole="button"
            className="h-11 justify-center px-4 active:opacity-70"
            onPress={() => setIsVisible((visible) => !visible)}
          >
            <AppText tone="strong" variant="label">
              {isVisible ? 'Ocultar' : 'Mostrar'}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {error ? <FieldError message={error} /> : null}
      {hint && !error ? (
        <AppText tone="muted" variant="caption">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

function FieldError({ message }: Readonly<{ message: string }>) {
  return (
    <AppText
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      tone="strong"
      variant="label"
    >
      {message}
    </AppText>
  );
}
