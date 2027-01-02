import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from './app-text';

/** The browser has no native tabs, so these only look similar. */
export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <View className="bg-surface p-2">
          <TabTrigger asChild href="/" name="index">
            <TabButton>Inicio</TabButton>
          </TabTrigger>
          <TabTrigger asChild href="/todos" name="todos">
            <TabButton>Pendientes</TabButton>
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'>;

function TabButton({ children, isFocused, ...props }: Readonly<TabButtonProps>) {
  return (
    <Pressable {...props} className="h-12 flex-1 items-center justify-center active:opacity-70">
      <AppText tone={isFocused ? 'strong' : 'muted'} variant="label">
        {children}
      </AppText>
    </Pressable>
  );
}
