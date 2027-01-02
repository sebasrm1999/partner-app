import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/features/auth';
import { CoupleCard, useCouple, usePartner } from '@/features/couple';
import { TodoList } from '@/features/todos';
import { AppText } from '@/shared/ui/app-text';

export default function TodosScreen() {
  const router = useRouter();
  const session = useSession();
  const couple = useCouple();
  const partner = usePartner();
  const isReady = session.status === 'signedIn' && 'couple' in couple;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="w-full max-w-[640px] flex-1 self-center">
        {isReady ? (
          <TodoList
            coupleId={couple.couple.id}
            me={{ id: session.user.id, name: session.user.name }}
            onOpen={(id) => router.push({ pathname: '/todo/[id]', params: { id } })}
            partner={partner}
          />
        ) : (
          <>
            <AppText className="px-5 pb-4 pt-4" variant="title">
              Pendientes
            </AppText>
            <View className="px-5">
              <CoupleCard onInvite={() => router.push('/invite')} />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
