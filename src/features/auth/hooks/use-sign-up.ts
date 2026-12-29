import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useAuthRepository } from '../data/auth-repository-context';
import { type SignUpErrors, type SignUpValues, validateSignUp } from '../domain/sign-up';
import { authErrorMessage } from './auth-error-message';

export function useSignUp() {
  const repository = useAuthRepository();
  const [fieldErrors, setFieldErrors] = useState<SignUpErrors>({});
  const { mutate, isPending, error } = useMutation({
    mutationFn: ({ name, email, password }: SignUpValues) =>
      repository.signUp(name.trim(), email.trim(), password),
    networkMode: 'always',
  });

  const signUp = (values: SignUpValues) => {
    const errors = validateSignUp(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length === 0) {
      mutate(values);
    }
  };

  return { signUp, isPending, fieldErrors, errorMessage: authErrorMessage(error) };
}
