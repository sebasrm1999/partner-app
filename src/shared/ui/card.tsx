import type { PropsWithChildren } from 'react';
import { Pressable, View } from 'react-native';

type Tone = 'surface' | 'primary' | 'secondary' | 'accent';

type Props = PropsWithChildren<{
  /** On the pastel tones, use `<AppText tone="onPrimary">`. */
  tone?: Tone;
  /** Makes the whole card a button. Give it an `accessibilityLabel` too. */
  onPress?: () => void;
  accessibilityLabel?: string;
  className?: string;
}>;

const toneClasses: Record<Tone, string> = {
  surface: 'bg-surface',
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
};

export function Card({
  tone = 'surface',
  onPress,
  accessibilityLabel,
  className = '',
  children,
}: Readonly<Props>) {
  const classes = `rounded-card p-5 ${toneClasses[tone]} ${className}`;
  if (!onPress) {
    return <View className={classes}>{children}</View>;
  }
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      className={`${classes} active:opacity-70`}
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}
