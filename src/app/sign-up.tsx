import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { SignUpForm } from '@/features/auth';
import { BackButton } from '@/shared/ui/back-button';
import { FormScreen } from '@/shared/ui/form-screen';
import { TextLink } from '@/shared/ui/text-link';

export default function SignUpScreen() {
  const router = useRouter();
  return (
    <FormScreen
      description="Cada quien tiene la suya. En el siguiente paso se vinculan."
      title="Crea tu cuenta"
      top={<BackButton fallback="/sign-in" />}
    >
      <View className="gap-2">
        <SignUpForm />
        <TextLink onPress={() => router.dismissTo('/sign-in')} title="Ya tengo cuenta" />
      </View>
    </FormScreen>
  );
}
