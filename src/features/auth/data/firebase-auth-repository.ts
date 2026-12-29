import { FirebaseError } from 'firebase/app';
import {
  type Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';

import { AuthError, type AuthErrorReason, type User } from '../domain/session';
import type { AuthRepository } from './auth-repository';

const reasons = new Map<string, AuthErrorReason>([
  ['auth/invalid-credential', 'invalid-credentials'],
  ['auth/invalid-email', 'invalid-credentials'],
  ['auth/user-not-found', 'invalid-credentials'],
  ['auth/wrong-password', 'invalid-credentials'],
  ['auth/email-already-in-use', 'email-in-use'],
  ['auth/network-request-failed', 'network'],
  ['auth/too-many-requests', 'too-many-attempts'],
]);

const codeOf = (error: unknown) => (error instanceof FirebaseError ? error.code : '');

const toAuthError = (error: unknown) => new AuthError(reasons.get(codeOf(error)) ?? 'unknown');

const toUser = (user: FirebaseUser): User => ({
  id: user.uid,
  email: user.email ?? '',
  name: user.displayName ?? '',
});

export function createFirebaseAuthRepository(getAuth: () => Auth): AuthRepository {
  const listeners = new Set<(user: User | null) => void>();

  return {
    onUserChange(listener) {
      listeners.add(listener);
      const stop = onAuthStateChanged(getAuth(), (user) => listener(user ? toUser(user) : null));
      return () => {
        listeners.delete(listener);
        stop();
      };
    },
    async signIn(email, password) {
      try {
        await signInWithEmailAndPassword(getAuth(), email, password);
      } catch (error) {
        throw toAuthError(error);
      }
    },
    async signUp(name, email, password) {
      try {
        const { user } = await createUserWithEmailAndPassword(getAuth(), email, password);
        await updateProfile(user, { displayName: name });
        // Firebase reported the new user before it had a name, and does not report names.
        listeners.forEach((listener) => listener(toUser(user)));
      } catch (error) {
        throw toAuthError(error);
      }
    },
    async sendPasswordReset(email) {
      const auth = getAuth();
      auth.languageCode = 'es';
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (error) {
        if (codeOf(error) !== 'auth/user-not-found') {
          throw toAuthError(error);
        }
      }
    },
    signOut() {
      return signOut(getAuth());
    },
  };
}
