import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useAuthRepository } from '../data/auth-repository-context';
import { validateEmail } from '../domain/sign-up';
import { authErrorMessage } from './auth-error-message';

export function usePasswordReset() {
  const repository = useAuthRepository();
  const [emailError, setEmailError] = useState<string | null>(null);
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: (email: string) => repository.sendPasswordReset(email),
    networkMode: 'always',
  });

  const sendLink = (email: string) => {
    const problem = validateEmail(email);
    setEmailError(problem);
    if (!problem) {
      mutate(email.trim());
    }
  };

  return {
    sendLink,
    isPending,
    isSent: isSuccess,
    emailError,
    errorMessage: authErrorMessage(error),
  };
}
