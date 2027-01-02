import type { User } from '../domain/session';

/** What the auth feature needs. Tests use the in-memory version. */
export interface AuthRepository {
  /** Reports the current user, and again on every change. Returns how to stop listening. */
  onUserChange(listener: (user: User | null) => void): () => void;
  // Everything below, except signOut, rejects with an AuthError.
  signIn(email: string, password: string): Promise<void>;
  /** Creates the account, leaves the user signed in and sends the verification link. */
  signUp(name: string, email: string, password: string): Promise<void>;
  /** Also resolves when there is no such account, so nobody can find out who has one. */
  sendPasswordReset(email: string): Promise<void>;
  sendEmailVerification(): Promise<void>;
  /**
   * Sends a link to the new address. The email changes when it is opened, and then
   * the user has to sign in again.
   */
  changeEmail(newEmail: string): Promise<void>;
  /** Asks the server for changes made outside the app, like opening a link. */
  refreshUser(): Promise<void>;
  signOut(): Promise<void>;
}
