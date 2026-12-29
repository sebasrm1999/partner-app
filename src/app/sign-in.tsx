import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SignInForm } from '@/features/auth';
import { AppText } from '@/shared/ui/app-text';
import { CoupleMark } from '@/shared/ui/couple-mark';

const MARK_SIZE = 300;

export default function SignInScreen() {
  return (
    <View className="flex-1 overflow-hidden bg-background">
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerClassName="grow justify-between"
        keyboardShouldPersistTaps="handled"
      >
        {/* Bleeds off the top edge; the negative margin gives the space back. */}
        <View className="items-center" style={{ marginTop: -MARK_SIZE / 4 }}>
          <CoupleMark size={MARK_SIZE} />
        </View>
        <SafeAreaView edges={['bottom']}>
          <View className="gap-6 px-6 pb-6 pt-8">
            <View className="gap-2">
              <AppText variant="title">Lo de los dos,{'\n'}en un solo lugar</AppText>
              <AppText tone="muted">Entra para ver sus pendientes, compras y planes.</AppText>
            </View>
            <SignInForm />
          </View>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}
