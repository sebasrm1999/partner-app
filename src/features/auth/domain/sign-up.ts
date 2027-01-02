import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;

const emailSchema = z.email();

export type SignUpValues = { name: string; email: string; password: string };
export type SignUpErrors = Partial<Record<keyof SignUpValues, string>>;

/** Catches typos. Only a message sent to the address proves that it exists. */
export function validateEmail(email: string): string | null {
  return emailSchema.safeParse(email.trim()).success ? null : 'Escribe un correo válido';
}

/** One message per field to fix. Empty when the account can be created. */
export function validateSignUp({ name, email, password }: SignUpValues): SignUpErrors {
  const errors: SignUpErrors = {};
  if (!name.trim()) {
    errors.name = 'Escribe tu nombre';
  }
  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres`;
  } else if (!password.trim()) {
    errors.password = 'Usa letras, números o símbolos, no solo espacios';
  }
  return errors;
}
