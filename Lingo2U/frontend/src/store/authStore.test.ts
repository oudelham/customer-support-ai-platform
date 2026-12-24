import { beforeEach, describe, expect, it } from 'vitest';

const storage = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
    removeItem: (key: string) => {
      storage.delete(key);
    },
    clear: () => {
      storage.clear();
    },
  },
  writable: true,
});

describe('authStore', () => {
  beforeEach(() => {
    storage.clear();
  });

  it('stores and clears access and refresh tokens', async () => {
    const { useAuthStore } = await import('./authStore');
    useAuthStore.getState().setTokens('access-123', 'refresh-456');

    expect(useAuthStore.getState().accessToken).toBe('access-123');
    expect(useAuthStore.getState().refreshToken).toBe('refresh-456');
    expect(storage.get('Lingo2U_access')).toBe('access-123');
    expect(storage.get('Lingo2U_refresh')).toBe('refresh-456');

    useAuthStore.getState().logout();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().refreshToken).toBeNull();
    expect(storage.has('Lingo2U_access')).toBe(false);
    expect(storage.has('Lingo2U_refresh')).toBe(false);
  });
});
