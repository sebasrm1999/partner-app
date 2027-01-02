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
  /** Without it, the checkbox is disabled. */
  onToggle?: () => void;
  /** The "Eliminar" action of the screen reader. */
  onRemove?: () => void;
  /** Opens the detail, from anywhere but the checkbox. */
  onOpen: () => void;
  trailing?: ReactNode;
};

/** Row of a list of things to check off. Only the checkbox checks it. */
export function CheckRow({
  title,
  note,
  accessibilityDetail,
  checked,
  onToggle,
  onRemove,
  onOpen,
  trailing,
}: Readonly<Props>) {
  const { onPrimary } = useTheme();
  return (
    <View className="min-h-[56px] flex-row items-center bg-background py-1 pl-2 pr-5">
      <Pressable
        accessibilityActions={onRemove ? [{ name: 'delete', label: 'Eliminar' }] : []}
        accessibilityLabel={[title, note, accessibilityDetail].filter(Boolean).join(', ')}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled: !onToggle }}
        className="h-12 w-[50px] items-center justify-center active:opacity-70"
        disabled={!onToggle}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'delete') {
            onRemove?.();
          }
        }}
        onPress={onToggle}
      >
        <View
          className={`h-[26px] w-[26px] items-center justify-center rounded-[9px] border-2 ${onToggle ? '' : 'border-dashed opacity-60'} ${checked ? 'border-accent bg-accent' : 'border-border'}`}
        >
          {checked ? (
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={18}
              tintColor={onPrimary}
            />
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={`Abrir ${title}`}
        accessibilityRole="button"
        className="min-h-[48px] flex-1 flex-row items-center gap-2.5 active:opacity-70"
        onPress={onOpen}
      >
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
    </View>
  );
}
