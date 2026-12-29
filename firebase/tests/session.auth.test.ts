import type { AuthRepository } from '@/features/auth/data/auth-repository';
import type { User } from '@/features/auth/domain/session';

// What is saved on the phone. It survives when the app is closed.
const mockDevice = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async (key: string) => mockDevice.get(key) ?? null,
  setItem: async (key: string, value: string) => void mockDevice.set(key, value),
  removeItem: async (key: string) => void mockDevice.delete(key),
}));

const EMULATOR = 'http://127.0.0.1:9099';
const email = 'ana@example.com';
const password = 'test-password';

/** Opens the app from scratch: reloads every module, so nothing in memory is left. */
function openApp(): AuthRepository {
  jest.resetModules();
  const { connectAuthEmulator } =
    jest.requireActual<typeof import('firebase/auth')>('firebase/auth');
  const { getFirebaseAuth } =
    jest.requireActual<typeof import('@/shared/lib/firebase')>('@/shared/lib/firebase');
  const { createFirebaseAuthRepository } = jest.requireActual<
    typeof import('@/features/auth/data/firebase-auth-repository')
  >('@/features/auth/data/firebase-auth-repository');

  connectAuthEmulator(getFirebaseAuth(), EMULATOR, { disableWarnings: true });
  return createFirebaseAuthRepository(getFirebaseAuth);
}

const currentUser = (repository: AuthRepository) =>
  new Promise<User | null>((resolve) => {
    const stop = repository.onUserChange((user) => {
      resolve(user);
      setTimeout(() => stop());
    });
  });

beforeEach(async () => {
  mockDevice.clear();
  await fetch(`${EMULATOR}/emulator/v1/projects/demo-partner-app/accounts`, { method: 'DELETE' });
  await fetch(`${EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
});

it('keeps the session after closing and opening the app', async () => {
  await openApp().signIn(email, password);
  await expect(currentUser(openApp())).resolves.toMatchObject({ email });
});

it('creates an account that is signed in, has a name and stays on the phone', async () => {
  const repository = openApp();
  const onUser = jest.fn();
  const stop = repository.onUserChange(onUser);
  await repository.signUp('Beto', 'beto@example.com', password);
  stop();

  const beto = { email: 'beto@example.com', name: 'Beto' };
  expect(onUser).toHaveBeenLastCalledWith(expect.objectContaining(beto));
  await expect(currentUser(openApp())).resolves.toMatchObject(beto);
});

it('does not create a second account with the same email', async () => {
  await expect(openApp().signUp('Ana', email, password)).rejects.toMatchObject({
    reason: 'email-in-use',
  });
});

it('sends a password reset link, and does not reveal unknown accounts', async () => {
  await openApp().sendPasswordReset(email);
  await expect(openApp().sendPasswordReset('nobody@example.com')).resolves.toBeUndefined();

  const response = await fetch(`${EMULATOR}/emulator/v1/projects/demo-partner-app/oobCodes`);
  await expect(response.json()).resolves.toMatchObject({
    oobCodes: [{ email, requestType: 'PASSWORD_RESET' }],
  });
});

it('stays signed out after signing out and reopening the app', async () => {
  const repository = openApp();
  await repository.signIn(email, password);
  await repository.signOut();
  await expect(currentUser(openApp())).resolves.toBeNull();
});

it.each([
  ['a wrong password', email, 'wrong-password'],
  ['an unknown account', 'nobody@example.com', password],
  ['a malformed email', 'not-an-email', password],
])('reports invalid credentials for %s', async (_name, typedEmail, typedPassword) => {
  await expect(openApp().signIn(typedEmail, typedPassword)).rejects.toMatchObject({
    reason: 'invalid-credentials',
  });
});
