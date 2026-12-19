import { useEffect, useRef, useState } from 'react';
import {
  DEMO_EMAIL,
  clearSession,
  isDemoAccount,
  readSession,
  saveSession,
  validateCredentials,
} from './auth';
import { AccountPanel } from './components/AccountPanel';
import { Button } from './components/Button';
import { LoginForm } from './components/LoginForm';
import { WinterEffects } from './components/WinterEffects';
import type { Point2D, ValidationField } from './types';

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function App() {
  const [accountEmail, setAccountEmail] = useState<string | null>(() => {
    const saved = readSession();
    return saved === DEMO_EMAIL ? saved : null;
  });
  const [email, setEmail] = useState(() => accountEmail ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState('');
  const [sessionWarning, setSessionWarning] = useState('');
  const [invalidField, setInvalidField] = useState<ValidationField | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [focusAccount, setFocusAccount] = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [isInverted, setIsInverted] = useState(false);

  const fxLayerRef = useRef<HTMLDivElement>(null);
  const contrastBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.classList.toggle('is-inverted', isInverted);
  }, [isInverted]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('is-inverted');
    };
  }, []);

  function burstShards(originX: number, originY: number, count = 16): void {
    const fxLayer = fxLayerRef.current;
    if (!fxLayer || isReducedMotion()) {
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const shard = document.createElement('span');
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const distance = 60 + Math.random() * 120;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const rot = Math.round((Math.random() - 0.5) * 320);

      shard.className = i % 3 === 0 ? 'shard is-accent' : 'shard';
      shard.style.left = `${originX}px`;
      shard.style.top = `${originY}px`;
      shard.style.setProperty('--dx', `${dx}px`);
      shard.style.setProperty('--dy', `${dy}px`);
      shard.style.setProperty('--rot', `${rot}deg`);

      fxLayer.append(shard);
      shard.addEventListener('animationend', () => shard.remove(), { once: true });
    }
  }

  const clearError = (): void => {
    setInvalidField(null);
    setMessage('');
  };

  function handleLoginSubmit(origin: Point2D): void {
    clearError();

    const validation = validateCredentials(email, password);
    if (!validation.ok) {
      setInvalidField(validation.field);
      setMessage(validation.message);
      setShakeKey((k) => k + 1);
      return;
    }

    if (!isDemoAccount(validation.credentials)) {
      setMessage('Неверная почта или пароль.');
      return;
    }

    let warning = '';
    if (remember && !saveSession(validation.credentials.email)) {
      warning = 'Вход выполнен, но браузер не дал сохранить сессию.';
    }

    burstShards(origin.x, origin.y, 18);
    setEmail(validation.credentials.email);
    setPassword('');
    setSessionWarning(warning);
    setFocusAccount(true);
    setAccountEmail(validation.credentials.email);
  }

  function handleSignOut(): void {
    clearError();
    setSessionWarning('');
    if (!clearSession()) {
      setMessage('Не удалось очистить сохранённую сессию.');
    }
    setRemember(false);
    setFocusAccount(false);
    setFocusEmail(true);
    setAccountEmail(null);
  }

  function handleToggleContrast(): void {
    setIsInverted((prev) => !prev);
    const rect = contrastBtnRef.current?.getBoundingClientRect();
    if (rect) {
      burstShards(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    }
  }

  function handleFooterNotice(notice: string): void {
    clearError();
    setMessage(notice);
  }

  return (
    <>
      <WinterEffects />

      <div className="page">
        <header className="page-header">
          <h1 id="login-title">{accountEmail ? 'Аккаунт' : 'Вход в аккаунт'}</h1>
          <button
            ref={contrastBtnRef}
            type="button"
            id="contrast-toggle"
            className="corner-mark"
            aria-label="Переключить инверсию цветов"
            aria-pressed={isInverted}
            title="Переключить инверсию"
            onClick={handleToggleContrast}
          >
            ◆
          </button>
        </header>

        <main className="page-main">
          <div className="panel-frame">
            {accountEmail ? (
              <AccountPanel
                email={accountEmail}
                warning={sessionWarning}
                autoFocusHeading={focusAccount}
                onSignOut={handleSignOut}
              />
            ) : (
              <LoginForm
                email={email}
                password={password}
                remember={remember}
                message={message}
                invalidField={invalidField}
                shakeKey={shakeKey}
                autoFocusEmail={focusEmail}
                onEmailChange={(value) => {
                  setEmail(value);
                  clearError();
                }}
                onPasswordChange={(value) => {
                  setPassword(value);
                  clearError();
                }}
                onRememberChange={setRemember}
                onSubmit={handleLoginSubmit}
              />
            )}
          </div>
        </main>

        {!accountEmail && (
          <footer className="page-footer">
            <Button
              variant="link"
              onClick={() => handleFooterNotice('Восстановление пароля пока не подключено.')}
            >
              Забыли пароль?
            </Button>
            <span className="footer-sep" aria-hidden="true">
              /
            </span>
            <Button
              variant="link"
              onClick={() => handleFooterNotice('Регистрация новых аккаунтов пока недоступна.')}
            >
              Регистрация
            </Button>
          </footer>
        )}
      </div>

      <div ref={fxLayerRef} id="fx-layer" className="fx-layer" aria-hidden="true" />
    </>
  );
}
