import { AuthError, type User } from '../domain/session';
import type { AuthRepository } from './auth-repository';

type Account = User & { password: string };

/**
 * Fake repository for tests. `user` is the session already saved on the device.
 * Verification links count as opened as soon as they are sent.
 */
export function createInMemoryAuthRepository({
  user = null,
  accounts = [],
}: { user?: User | null; accounts?: Account[] } = {}): AuthRepository {
  const listeners = new Set<(user: User | null) => void>();
  const saved = [...accounts];
  let current = user;
  let isLinkOpened = false;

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
      const { id, name, emailVerified } = account;
      change({ id, email, name, emailVerified });
    },
    async signUp(name, email, password) {
      if (saved.some((a) => a.email === email)) {
        throw new AuthError('email-in-use');
      }
      const created = { id: `mem-${saved.length + 1}`, email, name, emailVerified: false };
      saved.push({ ...created, password });
      change(created);
    },
    async sendPasswordReset() {
      // Nothing to send in memory.
    },
    async sendEmailVerification() {
      isLinkOpened = true;
    },
    async changeEmail() {
      // Nothing to send in memory.
    },
    async refreshUser() {
      if (current && isLinkOpened) {
        change({ ...current, emailVerified: true });
      }
    },
    async signOut() {
      change(null);
    },
  };
}
