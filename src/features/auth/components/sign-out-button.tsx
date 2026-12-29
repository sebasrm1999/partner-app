import { Pressable } from 'react-native';

import { ThemedText } from '@/shared/ui/themed-text';

import { useAuthRepository } from '../data/auth-repository-context';

export function SignOutButton() {
  const repository = useAuthRepository();
  return (
    <Pressable
      accessibilityRole="button"
      className="items-center rounded-card bg-surface px-4 py-3 active:opacity-70"
      onPress={() => repository.signOut()}
    >
      <ThemedText>Cerrar sesión</ThemedText>
    </Pressable>
  );
}
