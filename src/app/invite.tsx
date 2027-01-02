import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { useSession } from '@/features/auth';
import { InvitePartner, useCouple } from '@/features/couple';
import { Button } from '@/shared/ui/button';
import { CoupleMark } from '@/shared/ui/couple-mark';
import { FormScreen } from '@/shared/ui/form-screen';
import { TextLink } from '@/shared/ui/text-link';

export default function InviteScreen() {
  const router = useRouter();
  const session = useSession();
  const { status } = useCouple();
  return (
    <FormScreen
      description="Compártele este código para que se una desde su teléfono."
      title="Invita a tu pareja"
      top={
        <View className="items-center pt-10">
          <CoupleMark
            pending
            size={144}
            you={session.status === 'signedIn' ? session.user.name : undefined}
          />
        </View>
      }
    >
      <View className="gap-3">
        <InvitePartner />
        <Button onPress={() => router.push('/join')} title="Tengo un código" variant="secondary" />
        {/* The tabs do not exist until the couple does. */}
        {status === 'waiting' ? (
          <TextLink onPress={() => router.dismissTo('/')} title="Entrar mientras espero" />
        ) : null}
      </View>
    </FormScreen>
  );
}
