export type User = { id: string; email: string; name: string };

export type Session =
  /** Still checking if there is a session saved on the device. */
  { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; user: User };

export type AuthErrorReason =
  'invalid-credentials' | 'email-in-use' | 'network' | 'too-many-attempts' | 'unknown';

/** Why an auth action failed, without exposing Firebase codes to the rest of the app. */
export class AuthError extends Error {
  constructor(readonly reason: AuthErrorReason) {
    super(`Auth failed: ${reason}`);
    this.name = 'AuthError';
  }
}
