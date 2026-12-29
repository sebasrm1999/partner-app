import { SignInError, type User } from '../domain/session';
import type { AuthRepository } from './auth-repository';

type Account = User & { password: string };

/** Fake repository for tests. `user` is the session already saved on the device. */
export function createInMemoryAuthRepository({
  user = null,
  accounts = [],
}: { user?: User | null; accounts?: Account[] } = {}): AuthRepository {
  const listeners = new Set<(user: User | null) => void>();
  let current = user;

  const change = (next: User | null) => {
    current = next;
    listeners.forEach((listener) => listener(current));
  };

  return {
    onUserChange(listener) {
      listeners.add(listener);
      listener(current);
      return () => listeners.delete(listener);
    },
    async signIn(email, password) {
      const account = accounts.find((a) => a.email === email && a.password === password);
      if (!account) {
        throw new SignInError('invalid-credentials');
      }
      change({ id: account.id, email: account.email });
    },
    async signOut() {
      change(null);
    },
  };
}
