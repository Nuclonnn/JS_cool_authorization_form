import { type FormEvent, useEffect, useRef } from 'react';
import type { Point2D, ValidationField } from '../types';
import { Button } from './Button';
import { StatusMessage } from './StatusMessage';
import { TextField } from './TextField';

interface LoginFormProps {
  email: string;
  password: string;
  remember: boolean;
  message: string;
  invalidField: ValidationField | null;
  shakeKey: number;
  autoFocusEmail: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onRememberChange: (checked: boolean) => void;
  onSubmit: (origin: Point2D) => void;
}

export function LoginForm({
  email,
  password,
  remember,
  message,
  invalidField,
  shakeKey,
  autoFocusEmail,
  onEmailChange,
  onPasswordChange,
  onRememberChange,
  onSubmit,
}: LoginFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocusEmail) {
      emailRef.current?.focus();
    }
  }, [autoFocusEmail]);

  useEffect(() => {
    const emailEl = emailRef.current;
    const passwordEl = passwordRef.current;
    emailEl?.classList.remove('is-shaking');
    passwordEl?.classList.remove('is-shaking');

    if (!invalidField || shakeKey === 0) {
      return;
    }

    const target = invalidField === 'email' ? emailEl : passwordEl;
    if (!target) {
      return;
    }

    void target.offsetWidth;
    target.classList.add('is-shaking');
    target.focus();
  }, [invalidField, shakeKey]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const rect = formRef.current?.getBoundingClientRect();
    const origin: Point2D = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: 0, y: 0 };

    onSubmit(origin);
  }

  return (
    <form
      ref={formRef}
      id="login-form"
      className="panel"
      method="post"
      aria-labelledby="login-title"
      onSubmit={handleSubmit}
      noValidate
    >
      <TextField
        ref={emailRef}
        id="email"
        name="email"
        type="email"
        label="Электронная почта"
        placeholder="name@example.com"
        autoComplete="username"
        required
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        invalid={invalidField === 'email'}
        describedBy="login-message"
      />

      <TextField
        ref={passwordRef}
        id="password"
        name="password"
        type="password"
        label="Пароль"
        placeholder="Не менее 8 символов"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => onPasswordChange(event.target.value)}
        invalid={invalidField === 'password'}
        describedBy="login-message"
      />

      <label className="remember" htmlFor="remember-device">
        <input
          id="remember-device"
          name="remember-device"
          type="checkbox"
          checked={remember}
          onChange={(event) => onRememberChange(event.target.checked)}
        />
        <span>Оставаться в аккаунте</span>
      </label>

      <Button type="submit">Войти</Button>

      <StatusMessage id="login-message" text={message} />

      <div className="divider" aria-hidden="true">
        <span>или через</span>
      </div>

      <div className="social-buttons" role="group" aria-label="Вход через соцсети">
        <Button variant="social" aria-label="Войти через Gmail" disabled>
          Gmail
        </Button>
        <Button variant="social" aria-label="Войти через Yandex" disabled>
          Yandex
        </Button>
      </div>
    </form>
  );
}
