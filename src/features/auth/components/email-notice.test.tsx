import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { AuthRepository } from '../data/auth-repository';
import { AuthRepositoryProvider } from '../data/auth-repository-context';
import { createInMemoryAuthRepository } from '../data/in-memory-auth-repository';
import { AuthError } from '../domain/session';
import { SessionProvider } from '../hooks/session-provider';
import { EmailNotice } from './email-notice';

const ana = { id: 'ana', email: 'ana@example.com', name: 'Ana', emailVerified: false };
const TITLE = 'Confirma tu correo';

const createRepository = (overrides: Partial<AuthRepository> = {}): AuthRepository => ({
  ...createInMemoryAuthRepository({ user: ana }),
  ...overrides,
});

const renderNotice = (repository: AuthRepository) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AuthRepositoryProvider repository={repository}>
        <SessionProvider>
          <EmailNotice />
        </SessionProvider>
      </AuthRepositoryProvider>
    </QueryClientProvider>,
  );

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

afterEach(() => jest.restoreAllMocks());

describe('EmailNotice', () => {
  it('is hidden when the email is already confirmed', async () => {
    await renderNotice(createInMemoryAuthRepository({ user: { ...ana, emailVerified: true } }));
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('sends the link again', async () => {
    const sendEmailVerification = jest.fn().mockResolvedValue(undefined);
    await renderNotice(createRepository({ sendEmailVerification }));
    expect(screen.getByText(/ana@example\.com/)).toBeOnTheScreen();

    await press('Reenviar enlace');
    expect(await screen.findByText(/^Enlace enviado/)).toBeOnTheScreen();
    expect(sendEmailVerification).toHaveBeenCalledTimes(1);
  });

  it('explains when the link could not be sent', async () => {
    await renderNotice(
      createRepository({
        sendEmailVerification: () => Promise.reject(new AuthError('too-many-attempts')),
      }),
    );
    await press('Reenviar enlace');
    expect(await screen.findByText('Demasiados intentos. Espera unos minutos')).toBeOnTheScreen();
  });

  it('disappears once the user confirmed it', async () => {
    const repository = createRepository();
    await repository.sendEmailVerification();
    await renderNotice(repository);
    await press('Ya lo confirmé');
    await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
  });

  it('says so when it is not confirmed yet', async () => {
    await renderNotice(createRepository());
    await press('Ya lo confirmé');
    expect(await screen.findByText(/^Todavía no está confirmado/)).toBeOnTheScreen();
  });

  it('checks by itself when coming back from the mail app', async () => {
    const listen = jest.spyOn(AppState, 'addEventListener');
    const repository = createRepository();
    await repository.sendEmailVerification();
    await renderNotice(repository);

    // Other libraries listen too, so tell everyone, like the phone does.
    const listeners = listen.mock.calls.filter(([type]) => type === 'change');
    await act(async () => listeners.forEach(([, onChange]) => onChange('active')));
    await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
  });

  describe('fixing the address', () => {
    async function changeTo(email: string, changeEmail: AuthRepository['changeEmail']) {
      await renderNotice(createRepository({ changeEmail }));
      await press('Corregir correo');
      await userEvent.setup().type(screen.getByLabelText('Correo nuevo'), email);
      await press('Enviar enlace');
    }

    it('sends the link to the new address', async () => {
      const changeEmail = jest.fn().mockResolvedValue(undefined);
      await changeTo(' ana@example.org ', changeEmail);
      expect(changeEmail).toHaveBeenCalledWith('ana@example.org');
      expect(await screen.findByText(/^Enviamos un enlace a ana@example\.org/)).toBeOnTheScreen();
    });

    it('does not send anything to a malformed address', async () => {
      const changeEmail = jest.fn();
      await changeTo('ana@correo', changeEmail);
      expect(screen.getByText('Escribe un correo válido')).toBeOnTheScreen();
      expect(changeEmail).not.toHaveBeenCalled();
    });

    it('asks to sign in again when the session is old', async () => {
      await changeTo('ana@example.org', () =>
        Promise.reject(new AuthError('needs-recent-sign-in')),
      );
      expect(
        await screen.findByText(
          'Por seguridad, cierra sesión, vuelve a entrar e inténtalo de nuevo',
        ),
      ).toBeOnTheScreen();
    });
  });
});
