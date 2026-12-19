import { describe, expect, it } from 'vitest';
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  STORAGE_KEY,
  clearSession,
  isDemoAccount,
  normalizeEmail,
  readSession,
  saveSession,
  validateCredentials,
} from './auth';
import type { StorageAdapter } from './types';

function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('auth helpers', () => {
  it('нормализует почту и валидирует поля', () => {
    expect(normalizeEmail('  Demo@Example.COM  ')).toBe('demo@example.com');
    expect(validateCredentials('', 'secret2026').ok).toBe(false);
    expect(validateCredentials('a@b', 'secret2026').ok).toBe(false);
    expect(validateCredentials(DEMO_EMAIL, '1234567').ok).toBe(false);
    expect(validateCredentials(DEMO_EMAIL, '12345678').ok).toBe(true);
    expect(isDemoAccount({ email: DEMO_EMAIL, password: DEMO_PASSWORD })).toBe(true);
  });

  it('сохраняет, читает и удаляет email без сохранения пароля', () => {
    const storage = createMemoryStorage();
    expect(saveSession(DEMO_EMAIL, storage)).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBe(DEMO_EMAIL);
    expect(readSession(storage)).toBe(DEMO_EMAIL);
    expect(clearSession(storage)).toBe(true);
    expect(readSession(storage)).toBeNull();
  });

  it('не падает при ошибке доступа к storage', () => {
    const brokenStorage: StorageAdapter = {
      getItem: () => {
        throw new Error('Blocked');
      },
      setItem: () => {
        throw new Error('Blocked');
      },
      removeItem: () => {
        throw new Error('Blocked');
      },
    };
    expect(saveSession(DEMO_EMAIL, brokenStorage)).toBe(false);
    expect(readSession(brokenStorage)).toBeNull();
    expect(clearSession(brokenStorage)).toBe(false);
  });
});
