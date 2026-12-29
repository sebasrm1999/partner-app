import { act, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import RootLayout from '@/app/_layout';
import type { AuthRepository, User } from '@/features/auth';

const ana: User = { id: 'ana', email: 'ana@example.com' };

let mockSavedUser: User | null = null;
let mockChangeUser: (user: User | null) => void;

jest.mock('@/features/auth/data/firebase-auth-repository', () => ({
  createFirebaseAuthRepository: (): Pick<AuthRepository, 'onUserChange'> => ({
    onUserChange: (listener) => {
      mockChangeUser = listener;
      listener(mockSavedUser);
      return () => {};
    },
  }),
}));

// The splash animation needs native code and has nothing to do with the routes.
jest.mock('@/shared/ui/animated-icon', () => ({ AnimatedSplashOverlay: () => null }));

function openApp(savedUser: User | null) {
  mockSavedUser = savedUser;
  return renderRouter({
    _layout: RootLayout,
    '(tabs)/index': () => <Text>Inicio</Text>,
    'sign-in': () => <Text>Entrada</Text>,
  });
}

describe('protected routes', () => {
  it('opens the sign-in screen without a session', async () => {
    await openApp(null);
    expect(await screen.findByText('Entrada')).toBeOnTheScreen();
    expect(screen.queryByText('Inicio')).toBeNull();
  });

  it('opens the tabs with a session', async () => {
    await openApp(ana);
    expect(await screen.findByText('Inicio')).toBeOnTheScreen();
    expect(screen.queryByText('Entrada')).toBeNull();
  });

  it('switches when signing in and out', async () => {
    await openApp(null);
    await act(() => mockChangeUser(ana));
    expect(await screen.findByText('Inicio')).toBeOnTheScreen();
    await act(() => mockChangeUser(null));
    expect(await screen.findByText('Entrada')).toBeOnTheScreen();
  });
});
