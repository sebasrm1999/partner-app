import { Pressable } from 'react-native';

import { AppText } from './app-text';

type Props = { title: string; onPress: () => void; align?: 'start' | 'center' };

/** The least important action of a screen, as text only. */
export function TextLink({ title, onPress, align = 'center' }: Readonly<Props>) {
  return (
    <Pressable
      accessibilityRole="button"
      className={`min-h-[44px] justify-center active:opacity-70 ${align === 'start' ? 'self-start' : 'self-center px-4'}`}
      onPress={onPress}
    >
      <AppText tone="strong" variant="label">
        {title}
      </AppText>
    </Pressable>
  );
}
