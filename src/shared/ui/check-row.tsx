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
  /** The "Eliminar" action of the screen reader. */
  onRemove: () => void;
  trailing?: ReactNode;
};

/** Row of a list of things to check off. Only the checkbox reacts to touches. */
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
    <View className="min-h-[56px] flex-row items-center bg-background py-1 pl-2 pr-5">
      <Pressable
        accessibilityActions={[{ name: 'delete', label: 'Eliminar' }]}
        accessibilityLabel={[title, note, accessibilityDetail].filter(Boolean).join(', ')}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        className="h-12 w-[50px] items-center justify-center active:opacity-70"
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'delete') {
            onRemove();
          }
        }}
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
      </Pressable>
      {/* The checkbox already reads the texts, so screen readers skip them here. */}
      <View className="mr-3 flex-1">
        <AppText
          accessible={false}
          className={checked ? 'line-through' : ''}
          importantForAccessibility="no"
          tone={checked ? 'muted' : 'default'}
        >
          {title}
        </AppText>
        {note ? (
          <AppText accessible={false} importantForAccessibility="no" tone="muted" variant="caption">
            {note}
          </AppText>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}
