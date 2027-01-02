import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/shared/theme/theme';

/** Each module adds its tab here, and in app-tabs.web.tsx. */
export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <NativeTabs
      backgroundColor={colors.backgroundElement}
      iconColor={{ default: colors.textSecondary, selected: colors.primaryStrong }}
      indicatorColor={colors.backgroundSelected}
      labelStyle={{
        default: { color: colors.textSecondary },
        selected: { color: colors.primaryStrong },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="home" sf={{ default: 'house', selected: 'house.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="todos">
        <NativeTabs.Trigger.Label>Pendientes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          md="check_box"
          sf={{ default: 'checkmark.square', selected: 'checkmark.square.fill' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
