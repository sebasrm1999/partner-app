import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmailNotice, SignOutButton, useSession } from '@/features/auth';
import { CoupleCard } from '@/features/couple';
import { BottomTabInset } from '@/shared/theme/theme';
import { AppText } from '@/shared/ui/app-text';
import { FormScrollView } from '@/shared/ui/form-scroll-view';

/** Each module will add its summary here. */
export default function HomeScreen() {
  const router = useRouter();
  const session = useSession();
  const name = session.status === 'signedIn' ? session.user.name : '';

  return (
    <View className="flex-1 bg-background">
      <FormScrollView>
        <SafeAreaView style={{ paddingBottom: BottomTabInset }}>
          <View className="w-full max-w-[480px] gap-6 self-center px-6 py-8">
            <AppText variant="title">{name ? `Hola, ${name}` : 'Hola'}</AppText>
            <CoupleCard onInvite={() => router.push('/invite')} />
            <EmailNotice />
            <SignOutButton />
          </View>
        </SafeAreaView>
      </FormScrollView>
    </View>
  );
}
