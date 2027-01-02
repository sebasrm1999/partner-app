import { SymbolView } from 'expo-symbols';
import { type PropsWithChildren, useRef } from 'react';
import { View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { useTheme } from '@/shared/hooks/use-theme';

type Props = PropsWithChildren<{ onDelete: () => void }>;

/**
 * Row that is deleted by swiping it to the left. It goes back to its place, so `onDelete`
 * can ask first. Screen readers can't swipe: give them another way.
 */
export function SwipeToDelete({ onDelete, children }: Readonly<Props>) {
  const { onPrimary } = useTheme();
  const row = useRef<SwipeableMethods>(null);

  return (
    <Swipeable
      onSwipeableWillOpen={() => {
        row.current?.close();
        onDelete();
      }}
      overshootRight={false}
      ref={row}
      renderRightActions={() => (
        <View className="w-24 items-center justify-center bg-danger">
          <SymbolView
            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
            size={24}
            tintColor={onPrimary}
          />
        </View>
      )}
    >
      {children}
    </Swipeable>
  );
}
