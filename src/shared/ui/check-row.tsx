import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';

import { AppText } from './app-text';

type Props = {
  title: string;
  note?: string;
  /** Read after the title and the note. */
  accessibilityDetail?: string;
  checked: boolean;
  onToggle: () => void;
  /** Long press, or the "Eliminar" action of the screen reader. */
  onRemove: () => void;
  trailing?: ReactNode;
};

/** Row of a list of things to check off. */
export function CheckRow({
  title,
  note,
  accessibilityDetail,
  checked,
  onToggle,
  onRemove,
  trailing,
}: Readonly<Props>) {
  const { onPrimary } = useTheme();
  return (
    <Pressable
      accessibilityActions={[{ name: 'delete', label: 'Eliminar' }]}
      accessibilityLabel={[title, note, accessibilityDetail].filter(Boolean).join(', ')}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      className="min-h-[56px] flex-row items-center gap-3 py-1 active:opacity-70"
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'delete') {
          onRemove();
        }
      }}
      onLongPress={onRemove}
      onPress={onToggle}
    >
      <View
        className={`h-[26px] w-[26px] items-center justify-center rounded-[9px] border-2 ${checked ? 'border-accent bg-accent' : 'border-border'}`}
      >
        {checked ? (
          <SymbolView
            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
            size={18}
            tintColor={onPrimary}
          />
        ) : null}
      </View>
      <View className="flex-1">
        <AppText className={checked ? 'line-through' : ''} tone={checked ? 'muted' : 'default'}>
          {title}
        </AppText>
        {note ? (
          <AppText tone="muted" variant="caption">
            {note}
          </AppText>
        ) : null}
      </View>
      {trailing}
    </Pressable>
  );
}
