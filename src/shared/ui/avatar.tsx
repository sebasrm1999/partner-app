import { View } from 'react-native';

import { AppText } from './app-text';

/** Initial of a person. Rose is always you and lavender your partner. Decorative. */
export function Avatar({ name, isMe }: Readonly<{ name: string; isMe: boolean }>) {
  return (
    <View
      className={`h-7 w-7 items-center justify-center rounded-full ${isMe ? 'bg-primary' : 'bg-secondary'}`}
    >
      <AppText maxFontSizeMultiplier={1} tone="onPrimary" variant="caption">
        {name.trim().charAt(0).toUpperCase() || '?'}
      </AppText>
    </View>
  );
}
