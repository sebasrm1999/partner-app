import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useAuthRepository } from '../data/auth-repository-context';
import { type SignUpErrors, type SignUpValues, validateSignUp } from '../domain/sign-up';
import { authErrorMessage } from './auth-error-message';

type Field = keyof SignUpValues;

const ALL_FIELDS: Field[] = ['name', 'email', 'password'];

/** State of the sign-up form. A field shows its error after leaving it or after submitting. */
export function useSignUp() {
  const repository = useAuthRepository();
  const [values, setValues] = useState<SignUpValues>({ name: '', email: '', password: '' });
  const [checkedFields, setCheckedFields] = useState<Field[]>([]);
  const { mutate, isPending, error } = useMutation({
    mutationFn: ({ name, email, password }: SignUpValues) =>
      repository.signUp(name.trim(), email.trim(), password),
    networkMode: 'always',
  });

  const errors = validateSignUp(values);
  const fieldErrors: SignUpErrors = Object.fromEntries(
    checkedFields.map((field) => [field, errors[field]]),
  );

  const setValue = (field: Field, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const leaveField = (field: Field) => {
    // Passing through an empty field is not a mistake yet.
    if (values[field]) {
      setCheckedFields((current) => [...new Set([...current, field])]);
    }
  };

  const submit = () => {
    setCheckedFields(ALL_FIELDS);
    if (Object.keys(errors).length === 0) {
      mutate(values);
    }
  };

  return {
    values,
    setValue,
    leaveField,
    submit,
    isPending,
    fieldErrors,
    errorMessage: authErrorMessage(error),
  };
}
