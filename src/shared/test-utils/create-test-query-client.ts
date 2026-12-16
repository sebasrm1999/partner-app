import { QueryClient } from '@tanstack/react-query';

/** QueryClient for tests: no retries and no garbage-collection timers left running. */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
}
