import { useMutation } from '@tanstack/react-query';

import { useAuthRepository } from '../data/auth-repository-context';
import { authErrorMessage } from './auth-error-message';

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

  return { signIn, isPending, errorMessage: authErrorMessage(error) };
}
