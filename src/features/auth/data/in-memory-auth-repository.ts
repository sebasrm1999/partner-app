import { AuthError, type User } from '../domain/session';
import type { AuthRepository } from './auth-repository';

type Account = User & { password: string };

/** Fake repository for tests. `user` is the session already saved on the device. */
export function createInMemoryAuthRepository({
  user = null,
  accounts = [],
}: { user?: User | null; accounts?: Account[] } = {}): AuthRepository {
  const listeners = new Set<(user: User | null) => void>();
  const saved = [...accounts];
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
      const account = saved.find((a) => a.email === email && a.password === password);
      if (!account) {
        throw new AuthError('invalid-credentials');
      }
      change({ id: account.id, email: account.email, name: account.name });
    },
    async signUp(name, email, password) {
      if (saved.some((a) => a.email === email)) {
        throw new AuthError('email-in-use');
      }
      const created = { id: `mem-${saved.length + 1}`, email, name };
      saved.push({ ...created, password });
      change(created);
    },
    async sendPasswordReset() {
      // Nothing to send in memory.
    },
    async signOut() {
      change(null);
    },
  };
}
