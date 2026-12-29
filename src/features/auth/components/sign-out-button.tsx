import { Button } from '@/shared/ui/button';

import { useAuthRepository } from '../data/auth-repository-context';

export function SignOutButton() {
  const repository = useAuthRepository();
  return <Button onPress={() => repository.signOut()} title="Cerrar sesión" variant="secondary" />;
}
