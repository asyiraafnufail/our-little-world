const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

import {
  secureStorageAdapter,
  setRememberMePreference,
} from '@/lib/secure-storage';

describe('Remember Me storage behavior', () => {
  beforeEach(() => {
    mockStore.clear();
    setRememberMePreference(true);
  });

  it('keeps session in memory only when rememberMe is false', async () => {
    setRememberMePreference(false);
    await secureStorageAdapter.setItem('session', 'ephemeral-token');

    expect(mockStore.size).toBe(0);
    expect(await secureStorageAdapter.getItem('session')).toBe(
      'ephemeral-token',
    );
  });

  it('persists session to SecureStore when rememberMe is true', async () => {
    setRememberMePreference(true);
    await secureStorageAdapter.setItem('session', 'persisted-token');

    expect(mockStore.get('session')).toBe('persisted-token');
  });
});
