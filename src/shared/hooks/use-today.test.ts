import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useToday } from './use-today';

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('changes the day when the app comes back after midnight', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 31, 23, 50), advanceTimers: true });
  const listen = jest.spyOn(AppState, 'addEventListener');
  const { result } = await renderHook(() => useToday());
  expect(result.current).toBe('2026-12-31');

  jest.setSystemTime(new Date(2027, 0, 1, 8));
  const listeners = listen.mock.calls.filter(([type]) => type === 'change');
  await act(async () => listeners.forEach(([, onChange]) => onChange('active')));
  expect(result.current).toBe('2027-01-01');
});
