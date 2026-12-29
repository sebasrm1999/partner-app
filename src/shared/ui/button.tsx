import { ActivityIndicator, Pressable } from 'react-native';

import { AppText } from './app-text';

type Variant = 'primary' | 'secondary';

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  /** Shows a spinner and ignores presses. */
  loading?: boolean;
};

const backgroundClasses: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-surface-selected',
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
}: Readonly<Props>) {
  const tone = variant === 'primary' ? 'onPrimary' : 'default';
  const isBlocked = disabled || loading;
  return (
    <Pressable
      accessibilityLabel={title}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isBlocked }}
      className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-card px-4 py-3 active:opacity-70 ${backgroundClasses[variant]} ${disabled ? 'opacity-50' : ''}`}
      disabled={isBlocked}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator className={variant === 'primary' ? 'text-on-primary' : 'text-text'} />
      ) : null}
      <AppText className="font-semibold" tone={tone}>
        {title}
      </AppText>
    </Pressable>
  );
}
