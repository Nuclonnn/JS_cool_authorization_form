import type { Credentials, StorageAdapter, ValidationResult } from './types';

export const DEMO_EMAIL = 'demo@example.com';
export const DEMO_PASSWORD = 'secret2026';
export const STORAGE_KEY = 'auth_saved_email';
export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (rawEmail: string): string => rawEmail.trim().toLowerCase();

export function validateCredentials(rawEmail: string, password: string): ValidationResult {
  const email = normalizeEmail(rawEmail);

  if (!EMAIL_PATTERN.test(email)) {
    return {
      ok: false,
      field: 'email',
      message: 'Введите почту в формате name@example.com.',
    };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      field: 'password',
      message: `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`,
    };
  }

  return {
    ok: true,
    credentials: { email, password },
  };
}

export const isDemoAccount = (credentials: Credentials): boolean =>
  credentials.email === DEMO_EMAIL && credentials.password === DEMO_PASSWORD;

export const saveSession = (email: string, storage?: StorageAdapter): boolean => {
  try {
    const target = storage ?? window.localStorage;
    target.setItem(STORAGE_KEY, email);
    return true;
  } catch {
    return false;
  }
};

export const readSession = (storage?: StorageAdapter): string | null => {
  try {
    const target = storage ?? window.localStorage;
    return target.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const clearSession = (storage?: StorageAdapter): boolean => {
  try {
    const target = storage ?? window.localStorage;
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
};
