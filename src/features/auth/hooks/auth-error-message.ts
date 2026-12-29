import { AuthError, type AuthErrorReason } from '../domain/session';

const messages: Record<AuthErrorReason, string> = {
  'invalid-credentials': 'El correo o la contraseña no son correctos',
  'email-in-use': 'Ya hay una cuenta con ese correo',
  network: 'No hay conexión. Inténtalo de nuevo',
  'too-many-attempts': 'Demasiados intentos. Espera unos minutos',
  unknown: 'Algo salió mal. Inténtalo de nuevo',
};

/** What to tell the user, or null when there is no error. */
export function authErrorMessage(error: Error | null): string | null {
  if (!error) {
    return null;
  }
  return messages[error instanceof AuthError ? error.reason : 'unknown'];
}
