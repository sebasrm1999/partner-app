import type { User } from '../domain/session';

/** What the auth feature needs. Tests use the in-memory version. */
export interface AuthRepository {
  /** Reports the current user, and again on every change. Returns how to stop listening. */
  onUserChange(listener: (user: User | null) => void): () => void;
  /** These three reject with an AuthError. */
  signIn(email: string, password: string): Promise<void>;
  /** Creates the account and leaves the user signed in. */
  signUp(name: string, email: string, password: string): Promise<void>;
  /** Also resolves when there is no such account, so nobody can find out who has one. */
  sendPasswordReset(email: string): Promise<void>;
  signOut(): Promise<void>;
}
