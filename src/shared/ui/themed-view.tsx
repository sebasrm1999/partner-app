import { View, type ViewProps } from 'react-native';

import type { ThemeColor } from '@/shared/theme/theme';

export type ThemedViewProps = ViewProps & {
  type?: ThemeColor;
};

const backgroundClasses: Record<ThemeColor, string> = {
  background: 'bg-background',
  backgroundElement: 'bg-surface',
  backgroundSelected: 'bg-surface-selected',
  text: 'bg-text',
  textSecondary: 'bg-text-muted',
};

export function ThemedView({ type = 'background', className, ...rest }: Readonly<ThemedViewProps>) {
  return (
    <View className={[backgroundClasses[type], className].filter(Boolean).join(' ')} {...rest} />
  );
}
