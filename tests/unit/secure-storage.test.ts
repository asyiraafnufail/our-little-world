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

import { secureStorageAdapter } from '@/lib/secure-storage';

describe('secureStorageAdapter', () => {
  beforeEach(() => {
    mockStore.clear();
  });

  it('stores and retrieves small values directly', async () => {
    await secureStorageAdapter.setItem('session', 'short-token');
    expect(await secureStorageAdapter.getItem('session')).toBe('short-token');
  });

  it('chunks and reassembles values larger than 1800 bytes', async () => {
    const largeValue = 'x'.repeat(4000);
    await secureStorageAdapter.setItem('session', largeValue);

    expect(mockStore.get('session__chunks')).toBe('3');
    expect(await secureStorageAdapter.getItem('session')).toBe(largeValue);

    await secureStorageAdapter.removeItem('session');
    expect(await secureStorageAdapter.getItem('session')).toBeNull();
    expect(mockStore.size).toBe(0);
  });
});
