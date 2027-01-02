import { SymbolView } from 'expo-symbols';
import { Switch, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';
import { AppText } from '@/shared/ui/app-text';

type Props = {
  value: boolean;
  /** Who will be notified, and when. */
  note: string;
  onChange: (value: boolean) => void;
};

export function ReminderRow({ value, note, onChange }: Readonly<Props>) {
  const { textSecondary, primaryStrong, backgroundElement, backgroundSelected } = useTheme();
  return (
    <View className="min-h-[64px] flex-row items-center gap-3 px-4">
      <SymbolView
        name={{ ios: 'bell', android: 'notifications', web: 'notifications' }}
        size={22}
        tintColor={textSecondary}
      />
      <View className="flex-1">
        <AppText>Recordatorio</AppText>
        <AppText tone="muted" variant="caption">
          {note}
        </AppText>
      </View>
      <Switch
        accessibilityLabel="Recordatorio"
        onValueChange={onChange}
        thumbColor={value ? backgroundElement : textSecondary}
        trackColor={{ false: backgroundSelected, true: primaryStrong }}
        value={value}
      />
    </View>
  );
}
