import type { User } from '../domain/session';

/** What the auth feature needs. Tests use the in-memory version. */
export interface AuthRepository {
  /** Reports the current user, and again on every change. Returns how to stop listening. */
  onUserChange(listener: (user: User | null) => void): () => void;
  /** Rejects with a SignInError. */
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}
