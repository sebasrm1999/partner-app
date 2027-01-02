import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/features/auth';
import { useCouple, usePartner } from '@/features/couple';
import { TodoDetail } from '@/features/todos';
import { BackButton } from '@/shared/ui/back-button';

export default function TodoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useSession();
  const couple = useCouple();
  const partner = usePartner();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="w-full max-w-[640px] flex-1 self-center">
        {session.status === 'signedIn' && 'couple' in couple ? (
          <TodoDetail
            back={<BackButton fallback="/todos" />}
            coupleId={couple.couple.id}
            me={{ id: session.user.id, name: session.user.name }}
            onClose={() => (router.canGoBack() ? router.back() : router.replace('/todos'))}
            onManageTags={() => router.push('/tags')}
            partner={partner}
            todoId={id}
          />
        ) : (
          <View className="px-5">
            <BackButton fallback="/todos" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
