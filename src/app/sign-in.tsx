import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SignInForm } from '@/features/auth';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { CoupleMark } from '@/shared/ui/couple-mark';
import { FormScrollView } from '@/shared/ui/form-scroll-view';
import { TextLink } from '@/shared/ui/text-link';

const MARK_SIZE = 300;

export default function SignInScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 overflow-hidden bg-background">
      <FormScrollView>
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
            <View className="gap-3">
              <SignInForm
                forgotPassword={
                  <TextLink
                    align="start"
                    onPress={() => router.push('/reset-password')}
                    title="Olvidé mi contraseña"
                  />
                }
              />
              <Button
                onPress={() => router.push('/sign-up')}
                title="Crear una cuenta"
                variant="secondary"
              />
            </View>
          </View>
        </SafeAreaView>
      </FormScrollView>
    </View>
  );
}
