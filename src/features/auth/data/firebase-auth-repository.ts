import { FirebaseError } from 'firebase/app';
import { type Auth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';

import { SignInError, type SignInErrorReason } from '../domain/session';
import type { AuthRepository } from './auth-repository';

const invalidCredentialCodes = new Set([
  'auth/invalid-credential',
  'auth/invalid-email',
  'auth/user-not-found',
  'auth/wrong-password',
]);

function reasonFor(code: string): SignInErrorReason {
  if (invalidCredentialCodes.has(code)) {
    return 'invalid-credentials';
  }
  if (code === 'auth/network-request-failed') {
    return 'network';
  }
  return code === 'auth/too-many-requests' ? 'too-many-attempts' : 'unknown';
}

function toSignInError(error: unknown): SignInError {
  return new SignInError(reasonFor(error instanceof FirebaseError ? error.code : ''));
}

export function createFirebaseAuthRepository(getAuth: () => Auth): AuthRepository {
  return {
    onUserChange(listener) {
      return onAuthStateChanged(getAuth(), (user) => {
        listener(user ? { id: user.uid, email: user.email ?? '' } : null);
      });
    },
    async signIn(email, password) {
      try {
        await signInWithEmailAndPassword(getAuth(), email, password);
      } catch (error) {
        throw toSignInError(error);
      }
    },
    signOut() {
      return signOut(getAuth());
    },
  };
}
