export type User = { id: string; email: string };

export type Session =
  /** Still checking if there is a session saved on the device. */
  { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; user: User };

export type SignInErrorReason = 'invalid-credentials' | 'network' | 'too-many-attempts' | 'unknown';

/** Why a sign-in failed, without exposing Firebase codes to the rest of the app. */
export class SignInError extends Error {
  constructor(readonly reason: SignInErrorReason) {
    super(`Sign-in failed: ${reason}`);
    this.name = 'SignInError';
  }
}
