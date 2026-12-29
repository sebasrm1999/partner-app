import { useMutation } from '@tanstack/react-query';

import { useAuthRepository } from '../data/auth-repository-context';
import { SignInError, type SignInErrorReason } from '../domain/session';

const messages: Record<SignInErrorReason, string> = {
  'invalid-credentials': 'El correo o la contraseña no son correctos',
  network: 'No hay conexión. Inténtalo de nuevo',
  'too-many-attempts': 'Demasiados intentos. Espera unos minutos',
  unknown: 'No se pudo entrar. Inténtalo de nuevo',
};

export function useSignIn() {
  const repository = useAuthRepository();
  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: { email: string; password: string }) =>
      repository.signIn(values.email, values.password),
    // Offline, fail right away instead of waiting for the connection.
    networkMode: 'always',
  });

  const signIn = (email: string, password: string) => {
    const trimmedEmail = email.trim();
    if (trimmedEmail && password.trim()) {
      mutate({ email: trimmedEmail, password });
    }
  };

  const reason = error instanceof SignInError ? error.reason : 'unknown';
  return { signIn, isPending, errorMessage: error ? messages[reason] : null };
}
