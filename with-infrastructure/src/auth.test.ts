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

describe('normalizeEmail', () => {
  it('убирает пробелы и приводит почту к нижнему регистру', () => {
    expect(normalizeEmail('  Demo@Example.COM  ')).toBe('demo@example.com');
  });
});

describe('validateCredentials', () => {
  it('возвращает ошибку при пустой или некорректной почте', () => {
    for (const badEmail of ['', '   ', 'not-an-email', 'a@b', '@example.com']) {
      const result = validateCredentials(badEmail, 'secret2026');
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.field).toBe('email');
      }
    }
  });

  it('возвращает ошибку при пароле короче 8 символов и пропускает ровно 8', () => {
    const shortResult = validateCredentials('demo@example.com', '1234567');
    expect(shortResult.ok).toBe(false);
    if (!shortResult.ok) {
      expect(shortResult.field).toBe('password');
    }

    const exactResult = validateCredentials('demo@example.com', '12345678');
    expect(exactResult.ok).toBe(true);
  });

  it('пропускает корректную почту и пароль', () => {
    const result = validateCredentials('  DEMO@example.com ', 'secret2026');
    expect(result).toEqual({
      ok: true,
      credentials: {
        email: 'demo@example.com',
        password: 'secret2026',
      },
    });
  });
});

describe('isDemoAccount', () => {
  it('подтверждает верную тестовую пару', () => {
    expect(isDemoAccount({ email: DEMO_EMAIL, password: DEMO_PASSWORD })).toBe(true);
  });

  it('отклоняет неверный пароль или почту', () => {
    expect(isDemoAccount({ email: DEMO_EMAIL, password: 'wrongpassword' })).toBe(false);
    expect(isDemoAccount({ email: 'other@example.com', password: DEMO_PASSWORD })).toBe(false);
  });
});

describe('работа с сессией в storage', () => {
  it('сохраняет, читает и удаляет email без сохранения пароля', () => {
    const storage = createMemoryStorage();

    expect(saveSession(DEMO_EMAIL, storage)).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBe(DEMO_EMAIL);
    expect(readSession(storage)).toBe(DEMO_EMAIL);

    expect(clearSession(storage)).toBe(true);
    expect(readSession(storage)).toBeNull();
  });

  it('безопасно обрабатывает недоступный storage', () => {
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

  it('не падает при вызове без storage в окружении без window', () => {
    expect(saveSession(DEMO_EMAIL)).toBe(false);
    expect(readSession()).toBeNull();
    expect(clearSession()).toBe(false);
  });
});
