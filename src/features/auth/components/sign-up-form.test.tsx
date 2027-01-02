import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { AuthRepository } from '../data/auth-repository';
import { AuthRepositoryProvider } from '../data/auth-repository-context';
import { createInMemoryAuthRepository } from '../data/in-memory-auth-repository';
import { SignUpForm } from './sign-up-form';

const password = 'test-password';

const renderForm = (repository: AuthRepository) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AuthRepositoryProvider repository={repository}>
        <SignUpForm />
      </AuthRepositoryProvider>
    </QueryClientProvider>,
  );

async function fillAndSubmit(repository: AuthRepository, name: string, typedPassword = password) {
  await renderForm(repository);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Tu nombre'), name);
  await user.type(screen.getByLabelText('Correo'), ' ana@example.com ');
  await user.type(screen.getByLabelText('Contraseña'), typedPassword);
  await user.press(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('SignUpForm', () => {
  it('creates the account and leaves the user signed in', async () => {
    const repository = createInMemoryAuthRepository();
    const onUser = jest.fn();
    repository.onUserChange(onUser);

    await fillAndSubmit(repository, ' Ana ');

    expect(onUser).toHaveBeenLastCalledWith(
      expect.objectContaining({ email: 'ana@example.com', name: 'Ana' }),
    );
  });

  it('explains what to fix and does not create the account', async () => {
    const signUp = jest.fn();
    await fillAndSubmit({ ...createInMemoryAuthRepository(), signUp }, ' ', 'corta');
    expect(screen.getByText('Escribe tu nombre')).toBeOnTheScreen();
    expect(screen.getByText('Usa al menos 8 caracteres')).toBeOnTheScreen();
    expect(signUp).not.toHaveBeenCalled();
  });

  it('explains when the email already has an account', async () => {
    const accounts = [
      { id: 'ana', email: 'ana@example.com', name: 'Ana', emailVerified: true, password },
    ];
    await fillAndSubmit(createInMemoryAuthRepository({ accounts }), 'Ana');
    expect(await screen.findByText('Ya hay una cuenta con ese correo')).toBeOnTheScreen();
  });

  it('shows the error when leaving a field, and hides it as soon as it is fixed', async () => {
    await renderForm(createInMemoryAuthRepository());
    const user = userEvent.setup();
    const email = screen.getByLabelText('Correo');

    await user.type(email, 'ana@gmail');
    expect(screen.getByText('Escribe un correo válido')).toBeOnTheScreen();

    await fireEvent.changeText(email, 'ana@gmail.com');
    expect(screen.queryByText('Escribe un correo válido')).toBeNull();
  });

  it('does not complain about fields that are still empty', async () => {
    await renderForm(createInMemoryAuthRepository());
    await fireEvent(screen.getByLabelText('Correo'), 'blur');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
