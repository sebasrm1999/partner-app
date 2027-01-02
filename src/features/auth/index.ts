// Public API of the auth feature. Other code imports only from '@/features/auth'.
export { EmailNotice } from './components/email-notice';
export { PasswordResetForm } from './components/password-reset-form';
export { SignInForm } from './components/sign-in-form';
export { SignOutButton } from './components/sign-out-button';
export { SignUpForm } from './components/sign-up-form';
export type { AuthRepository } from './data/auth-repository';
export { AuthRepositoryProvider } from './data/auth-repository-context';
export { createFirebaseAuthRepository } from './data/firebase-auth-repository';
export type { Session, User } from './domain/session';
export { SessionProvider, useSession } from './hooks/session-provider';
