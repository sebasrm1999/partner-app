import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent } from '@testing-library/react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { AuthRepository } from '../data/auth-repository';
import { AuthRepositoryProvider } from '../data/auth-repository-context';
import { createInMemoryAuthRepository } from '../data/in-memory-auth-repository';
import { AuthError } from '../domain/session';
import { SignInForm } from './sign-in-form';

const password = 'test-password';
const accounts = [
  { id: 'ana', email: 'ana@example.com', name: 'Ana', emailVerified: true, password },
];

async function fillAndSubmit(repository: AuthRepository, email: string, typedPassword: string) {
  await render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AuthRepositoryProvider repository={repository}>
        <SignInForm />
      </AuthRepositoryProvider>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Correo'), email);
  await user.type(screen.getByLabelText('Contraseña'), typedPassword);
  await user.press(screen.getByRole('button', { name: 'Entrar' }));
}

describe('SignInForm', () => {
  it('signs in with a valid account, ignoring spaces around the email', async () => {
    const repository = createInMemoryAuthRepository({ accounts });
    const onUser = jest.fn();
    repository.onUserChange(onUser);

    await fillAndSubmit(repository, ' ana@example.com ', password);

    expect(onUser).toHaveBeenLastCalledWith({
      id: 'ana',
      email: 'ana@example.com',
      name: 'Ana',
      emailVerified: true,
    });
  });

  it('explains when the email or password is wrong', async () => {
    await fillAndSubmit(createInMemoryAuthRepository({ accounts }), 'ana@example.com', 'wrong');
    expect(await screen.findByText('El correo o la contraseña no son correctos')).toBeOnTheScreen();
  });

  it('explains when there is no connection', async () => {
    const offline: AuthRepository = {
      ...createInMemoryAuthRepository(),
      signIn: () => Promise.reject(new AuthError('network')),
    };
    await fillAndSubmit(offline, 'ana@example.com', password);
    expect(await screen.findByText('No hay conexión. Inténtalo de nuevo')).toBeOnTheScreen();
  });

  it('does not submit empty fields', async () => {
    const signIn = jest.fn();
    await fillAndSubmit({ ...createInMemoryAuthRepository(), signIn }, ' ', ' ');
    expect(signIn).not.toHaveBeenCalled();
  });
});
