import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent } from '@testing-library/react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { AuthRepository } from '../data/auth-repository';
import { AuthRepositoryProvider } from '../data/auth-repository-context';
import { createInMemoryAuthRepository } from '../data/in-memory-auth-repository';
import { AuthError } from '../domain/session';
import { PasswordResetForm } from './password-reset-form';

async function askFor(email: string, sendPasswordReset: AuthRepository['sendPasswordReset']) {
  await render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AuthRepositoryProvider repository={{ ...createInMemoryAuthRepository(), sendPasswordReset }}>
        <PasswordResetForm />
      </AuthRepositoryProvider>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Correo'), email);
  await user.press(screen.getByRole('button', { name: 'Enviar enlace' }));
}

describe('PasswordResetForm', () => {
  it('sends the link without revealing if the account exists', async () => {
    const send = jest.fn().mockResolvedValue(undefined);
    await askFor(' ana@example.com ', send);
    expect(send).toHaveBeenCalledWith('ana@example.com');
    expect(await screen.findByText(/^Si hay una cuenta con ese correo/)).toBeOnTheScreen();
  });

  it('does not send anything to a malformed email', async () => {
    const send = jest.fn();
    await askFor('ana@correo', send);
    expect(screen.getByText('Escribe un correo válido')).toBeOnTheScreen();
    expect(send).not.toHaveBeenCalled();
  });

  it('explains when it could not be sent', async () => {
    await askFor('ana@example.com', () => Promise.reject(new AuthError('network')));
    expect(await screen.findByText('No hay conexión. Inténtalo de nuevo')).toBeOnTheScreen();
  });
});
