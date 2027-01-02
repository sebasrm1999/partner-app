import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useAuthRepository } from '../data/auth-repository-context';
import { validateEmail } from '../domain/sign-up';
import { authErrorMessage } from './auth-error-message';

/** Confirming the email happens in the mail app, so it also checks when coming back. */
export function useEmailVerification() {
  const repository = useAuthRepository();
  const resend = useMutation({
    mutationFn: () => repository.sendEmailVerification(),
    networkMode: 'always',
  });
  const check = useMutation({
    mutationFn: () => repository.refreshUser(),
    networkMode: 'always',
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        // The user did not ask for this, so a failure is not worth a message.
        repository.refreshUser().catch(() => {});
      }
    });
    return () => subscription.remove();
  }, [repository]);

  return {
    resend: () => {
      check.reset();
      resend.mutate();
    },
    isResending: resend.isPending,
    isResent: resend.isSuccess,
    check: () => {
      resend.reset();
      check.mutate();
    },
    isChecking: check.isPending,
    /** Checked, and the email was still not confirmed. */
    isStillPending: check.isSuccess,
    errorMessage: authErrorMessage(resend.error ?? check.error),
  };
}

export function useChangeEmail() {
  const repository = useAuthRepository();
  const [emailError, setEmailError] = useState<string | null>(null);
  const { mutate, isPending, isSuccess, variables, error } = useMutation({
    mutationFn: (email: string) => repository.changeEmail(email),
    networkMode: 'always',
  });

  const changeEmail = (email: string) => {
    const problem = validateEmail(email);
    setEmailError(problem);
    if (!problem) {
      mutate(email.trim());
    }
  };

  return {
    changeEmail,
    isPending,
    /** Where the link was sent, or null if it was not. */
    sentTo: isSuccess ? variables : null,
    emailError,
    errorMessage: authErrorMessage(error),
  };
}
