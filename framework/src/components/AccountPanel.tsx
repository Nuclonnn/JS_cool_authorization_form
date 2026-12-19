import { useEffect, useRef } from 'react';
import { Button } from './Button';
import { StatusMessage } from './StatusMessage';

interface AccountPanelProps {
  email: string;
  warning: string;
  autoFocusHeading: boolean;
  onSignOut: () => void;
}

export function AccountPanel({ email, warning, autoFocusHeading, onSignOut }: AccountPanelProps) {
  const headingRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (autoFocusHeading) {
      headingRef.current?.focus();
    }
  }, [autoFocusHeading, email]);

  return (
    <section id="account-panel" className="panel" aria-labelledby="account-message">
      <p id="account-message" ref={headingRef} className="account-text" tabIndex={-1}>
        Вы вошли как <strong id="account-email">{email}</strong>
      </p>
      <StatusMessage id="session-warning" text={warning} />
      <Button id="sign-out" onClick={onSignOut}>
        Выйти
      </Button>
    </section>
  );
}
