import { act, renderHook } from '@testing-library/react';

import { AuthProvider, useAuth } from './AuthProvider';

const renderAuth = () =>
  renderHook(() => useAuth(), {
    wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
  });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.stubEnv('VITE_MOCK_AUTH_DELAY', undefined);
  vi.useRealTimers();
});

test('Mocked user is authorized after 1000ms by default', () => {
  const { result } = renderAuth();

  act(() => vi.advanceTimersByTime(999));
  expect(result.current.authState).toBe('loading');

  act(() => vi.advanceTimersByTime(1));
  expect(result.current.authState).toBe('authorized');
});

test('VITE_MOCK_AUTH_DELAY sets how long the mocked user waits', () => {
  vi.stubEnv('VITE_MOCK_AUTH_DELAY', '0');
  const { result } = renderAuth();

  act(() => vi.advanceTimersByTime(0));
  expect(result.current.authState).toBe('authorized');
});
