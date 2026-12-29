import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from './app-text';
import { FormScrollView } from './form-scroll-view';

type Props = PropsWithChildren<{
  title: string;
  description: string;
  /** Above the title: the back button, an illustration. */
  top?: ReactNode;
}>;

/** Screen that asks for one thing: title, short explanation and the form. */
export function FormScreen({ title, description, top, children }: Readonly<Props>) {
  return (
    <View className="flex-1 bg-background">
      <FormScrollView>
        <SafeAreaView className="flex-1">
          <View className="w-full max-w-[480px] flex-1 self-center px-6 pb-6 pt-2">
            {top}
            <View className="mb-8 mt-6 gap-2">
              <AppText variant="title">{title}</AppText>
              <AppText tone="muted">{description}</AppText>
            </View>
            {children}
          </View>
        </SafeAreaView>
      </FormScrollView>
    </View>
  );
}
