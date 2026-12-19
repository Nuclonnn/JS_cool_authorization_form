import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { DEMO_EMAIL, DEMO_PASSWORD, STORAGE_KEY } from './auth';

describe('App — форма авторизации', () => {
  it('показывает ошибку при неверной почте, переводит фокус и очищает ошибку при вводе', async () => {
    const user = userEvent.setup();
    render(<App />);

    const emailInput = screen.getByLabelText('Электронная почта');
    await user.type(emailInput, 'bad-email');
    await user.type(screen.getByLabelText('Пароль'), '12345678');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Введите почту в формате name@example.com.'
    );
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveClass('is-shaking');
    expect(emailInput).toHaveFocus();

    await user.type(emailInput, 'x');
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(emailInput).not.toHaveClass('is-shaking');
  });

  it('показывает ошибку при коротком пароле и фокусирует поле пароля', async () => {
    const user = userEvent.setup();
    render(<App />);

    const passwordInput = screen.getByLabelText('Пароль');
    await user.type(screen.getByLabelText('Электронная почта'), DEMO_EMAIL);
    await user.type(passwordInput, '12345');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Пароль должен быть не короче 8 символов.'
    );
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveFocus();
  });

  it('сообщает о неверной паре логин-пароль', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Электронная почта'), DEMO_EMAIL);
    await user.type(screen.getByLabelText('Пароль'), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('status')).toHaveTextContent('Неверная почта или пароль.');
  });

  it('входит без сохранения в localStorage, если галочка не отмечена', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Электронная почта'), `  ${DEMO_EMAIL.toUpperCase()} `);
    await user.type(screen.getByLabelText('Пароль'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('heading', { name: 'Аккаунт' })).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });

  it('сохраняет только почту при отмеченной галочке и возвращает фокус в email после выхода', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Электронная почта'), DEMO_EMAIL);
    await user.type(screen.getByLabelText('Пароль'), DEMO_PASSWORD);
    await user.click(screen.getByLabelText('Оставаться в аккаунте'));
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('heading', { name: 'Аккаунт' })).toBeInTheDocument();
    expect(screen.getByText(DEMO_EMAIL)).toBeInTheDocument();
    expect(window.localStorage.length).toBe(1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(DEMO_EMAIL);

    await user.click(screen.getByRole('button', { name: 'Выйти' }));

    expect(screen.getByRole('heading', { name: 'Вход в аккаунт' })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByLabelText('Электронная почта')).toHaveFocus();
  });

  it('показывает предупреждение на экране аккаунта, если браузер не дал сохранить сессию', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });

    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Электронная почта'), DEMO_EMAIL);
    await user.type(screen.getByLabelText('Пароль'), DEMO_PASSWORD);
    await user.click(screen.getByLabelText('Оставаться в аккаунте'));
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByRole('heading', { name: 'Аккаунт' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Вход выполнен, но браузер не дал сохранить сессию.'
    );
  });

  it('восстанавливает сохранённую сессию демо-аккаунта, но игнорирует чужой email', () => {
    window.localStorage.setItem(STORAGE_KEY, 'other@example.com');
    const { unmount } = render(<App />);
    expect(screen.getByRole('heading', { name: 'Вход в аккаунт' })).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(STORAGE_KEY, DEMO_EMAIL);
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Аккаунт' })).toBeInTheDocument();
    expect(screen.getByText(DEMO_EMAIL)).toBeInTheDocument();
  });

  it('переключает инверсию темы и показывает уведомления кнопок подвала', async () => {
    const user = userEvent.setup();
    render(<App />);

    const contrastBtn = screen.getByRole('button', { name: 'Переключить инверсию цветов' });
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(contrastBtn);
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.body).toHaveClass('is-inverted');

    await user.click(screen.getByRole('button', { name: 'Забыли пароль?' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Восстановление пароля пока не подключено.'
    );
  });
});
