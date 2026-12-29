export const MIN_PASSWORD_LENGTH = 8;

export type SignUpValues = { name: string; email: string; password: string };
export type SignUpErrors = Partial<Record<keyof SignUpValues, string>>;

/** Catches typos. Only a message sent to the address proves that it exists. */
export function validateEmail(email: string): string | null {
  const [user, domain, ...rest] = email.trim().split('@');
  const domainParts = domain?.split('.') ?? [];
  const isValid =
    Boolean(user) &&
    rest.length === 0 &&
    domainParts.length > 1 &&
    domainParts.every(Boolean) &&
    !/\s/.test(email.trim());
  return isValid ? null : 'Escribe un correo válido';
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
  }
  return errors;
}
