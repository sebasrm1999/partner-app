import { View } from 'react-native';

import { useSession } from '@/features/auth';
import { JoinCoupleForm } from '@/features/couple';
import { BackButton } from '@/shared/ui/back-button';
import { CoupleMark } from '@/shared/ui/couple-mark';
import { FormScreen } from '@/shared/ui/form-screen';

export default function JoinScreen() {
  const session = useSession();
  return (
    <FormScreen
      description="Son 8 letras y números. Pídeselo a tu pareja si no lo tienes."
      title="Escribe su código"
      top={
        <>
          <BackButton fallback="/invite" />
          <View className="items-center">
            <CoupleMark
              size={144}
              you={session.status === 'signedIn' ? session.user.name : undefined}
            />
          </View>
        </>
      }
    >
      <JoinCoupleForm />
    </FormScreen>
  );
}
