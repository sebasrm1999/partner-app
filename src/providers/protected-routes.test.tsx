import { act, screen, userEvent } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import HomeScreen from '@/app/(tabs)/index';
import RootLayout from '@/app/_layout';
import InviteScreen from '@/app/invite';
import JoinScreen from '@/app/join';
import ResetPasswordScreen from '@/app/reset-password';
import SignInScreen from '@/app/sign-in';
import SignUpScreen from '@/app/sign-up';
import type { AuthRepository, User } from '@/features/auth';
import type { CoupleRepository } from '@/features/couple';
import { queryClient } from '@/shared/lib/query-client';

const ana: User = { id: 'ana', email: 'ana@example.com', name: 'Ana', emailVerified: true };

let mockSavedUser: User | null = null;
let mockChangeUser: (user: User | null) => void;
let mockCouples: CoupleRepository;

jest.mock('@/features/auth/data/firebase-auth-repository', () => ({
  createFirebaseAuthRepository: (): Pick<AuthRepository, 'onUserChange'> => ({
    onUserChange: (listener) => {
      mockChangeUser = listener;
      listener(mockSavedUser);
      return () => {};
    },
  }),
}));

// Forwards to `mockCouples`, so each test starts with an empty one.
jest.mock('@/features/couple/data/firestore-couple-repository', () => ({
  createFirestoreCoupleRepository: (): CoupleRepository => ({
    onCouplesChange: (...args) => mockCouples.onCouplesChange(...args),
    createInvite: (...args) => mockCouples.createInvite(...args),
    join: (...args) => mockCouples.join(...args),
    saveName: (...args) => mockCouples.saveName(...args),
    onNameChange: (...args) => mockCouples.onNameChange(...args),
  }),
}));

jest.mock('@/features/todos/data/firestore-todo-repository', () => ({
  createFirestoreTodoRepository: () =>
    jest
      .requireActual('@/features/todos/data/in-memory-todo-repository')
      .createInMemoryTodoRepository(),
}));

// The splash animation needs native code and has nothing to do with the routes.
jest.mock('@/shared/ui/animated-icon', () => ({ AnimatedSplashOverlay: () => null }));

// Only for tests, so it is not part of the public API of the feature.
const { createInMemoryCoupleRepository } = jest.requireActual<{
  createInMemoryCoupleRepository: () => CoupleRepository;
}>('@/features/couple/data/in-memory-couple-repository');

const SIGN_IN = /^Lo de los dos/;
const HOME = 'Hola, Ana';
const CODE = /^[A-Z2-9]{4} [A-Z2-9]{4}$/;

beforeEach(() => {
  mockCouples = createInMemoryCoupleRepository();
  queryClient.clear();
});
afterAll(() => queryClient.clear());

function openApp(savedUser: User | null) {
  mockSavedUser = savedUser;
  return renderRouter({
    _layout: RootLayout,
    '(tabs)/_layout': () => <Slot />,
    '(tabs)/index': HomeScreen,
    '(tabs)/todos': () => <Text>Pendientes</Text>,
    'todo/[id]': () => <Text>Pendiente</Text>,
    tags: () => <Text>Etiquetas</Text>,
    'sign-in': SignInScreen,
    'sign-up': SignUpScreen,
    'reset-password': ResetPasswordScreen,
    invite: InviteScreen,
    join: JoinScreen,
  });
}

const press = async (name: string) =>
  userEvent.setup().press(await screen.findByRole('button', { name }));

describe('without a session', () => {
  it('opens the sign-in screen', async () => {
    await openApp(null);
    expect(await screen.findByText(SIGN_IN)).toBeOnTheScreen();
    expect(screen.queryByText(HOME)).toBeNull();
  });

  it.each([
    ['Crear una cuenta', 'Crea tu cuenta'],
    ['Olvidé mi contraseña', 'Recupera tu contraseña'],
  ])('"%s" opens "%s", and it is possible to go back', async (button, title) => {
    await openApp(null);
    await press(button);
    expect(await screen.findByText(title)).toBeOnTheScreen();
    await press('Volver');
    expect(await screen.findByText(SIGN_IN)).toBeOnTheScreen();
  });
});

describe('with a session', () => {
  it('asks a new user to invite their partner, and lets them in meanwhile', async () => {
    await openApp(null);
    await act(() => mockChangeUser(ana));
    expect(await screen.findByText(CODE)).toBeOnTheScreen();

    await press('Entrar mientras espero');
    expect(await screen.findByText(HOME)).toBeOnTheScreen();

    await press('Invita a tu pareja');
    expect(await screen.findByText(CODE)).toBeOnTheScreen();
  });

  it('opens the home by itself when the partner joins', async () => {
    await openApp(ana);
    const code = String((await screen.findByText(CODE)).props.children);
    await act(() => mockCouples.join('beto', code.replace(' ', '')));
    expect(await screen.findByText(HOME)).toBeOnTheScreen();
    expect(screen.queryByText(CODE)).toBeNull();
  });

  it('opens the home after typing the code of the partner', async () => {
    const { code } = await mockCouples.createInvite('beto', null);
    await openApp(ana);
    await press('Tengo un código');
    await userEvent.setup().type(await screen.findByLabelText('Código de invitación'), code);
    await press('Vincularnos');
    expect(await screen.findByText(HOME)).toBeOnTheScreen();
  });

  it('goes straight home when already linked, and out when signing out', async () => {
    const { code } = await mockCouples.createInvite('ana', null);
    await mockCouples.join('beto', code);
    await openApp(ana);
    expect(await screen.findByText(HOME)).toBeOnTheScreen();

    await act(() => mockChangeUser(null));
    expect(await screen.findByText(SIGN_IN)).toBeOnTheScreen();
  });
});
