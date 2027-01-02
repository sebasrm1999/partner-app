import { FirebaseError } from 'firebase/app';
import {
  type Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
  verifyBeforeUpdateEmail,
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
  ['auth/requires-recent-login', 'needs-recent-sign-in'],
]);

const codeOf = (error: unknown) => (error instanceof FirebaseError ? error.code : '');

const toAuthError = (error: unknown) => new AuthError(reasons.get(codeOf(error)) ?? 'unknown');

const toUser = (user: FirebaseUser): User => ({
  id: user.uid,
  email: user.email ?? '',
  name: user.displayName ?? '',
  emailVerified: user.emailVerified,
});

export function createFirebaseAuthRepository(getAuth: () => Auth): AuthRepository {
  const listeners = new Set<(user: User | null) => void>();

  /** Firebase only reports sign-ins and sign-outs, not changes in the user's data. */
  const reportChanges = (user: FirebaseUser) =>
    listeners.forEach((listener) => listener(toUser(user)));

  /** Runs something that needs a signed-in user, with the emails in Spanish. */
  async function withUser(action: (user: FirebaseUser) => Promise<void>) {
    const auth = getAuth();
    auth.languageCode = 'es';
    if (!auth.currentUser) {
      throw new AuthError('unknown');
    }
    try {
      await action(auth.currentUser);
    } catch (error) {
      throw toAuthError(error);
    }
  }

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
        reportChanges(user);
      } catch (error) {
        throw toAuthError(error);
      }
      // The account already exists: if this fails, the user can ask for the link again.
      await withUser(sendEmailVerification).catch(() => {});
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
    sendEmailVerification() {
      return withUser(sendEmailVerification);
    },
    changeEmail(newEmail) {
      return withUser((user) => verifyBeforeUpdateEmail(user, newEmail));
    },
    refreshUser() {
      return withUser(async (user) => {
        await reload(user);
        reportChanges(user);
      });
    },
    signOut() {
      return signOut(getAuth());
    },
  };
}
