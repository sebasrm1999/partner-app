import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SignInForm } from '@/features/auth';
import { ThemedText } from '@/shared/ui/themed-text';
import { ThemedView } from '@/shared/ui/themed-view';

export default function SignInScreen() {
  return (
    <ThemedView className="flex-1">
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerClassName="grow justify-center gap-8 p-6"
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText type="subtitle">Partner App</ThemedText>
          <SignInForm />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
