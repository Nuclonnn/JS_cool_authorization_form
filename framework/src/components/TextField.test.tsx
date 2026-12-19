import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextField } from './TextField';

describe('TextField', () => {
  it('связывает label с полем и не ставит ARIA-ошибку в валидном состоянии', () => {
    render(<TextField id="email" label="Электронная почта" type="email" />);

    const input = screen.getByLabelText('Электронная почта');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('отмечает невалидное поле через aria-invalid и aria-describedby', () => {
    render(
      <TextField
        id="email"
        label="Электронная почта"
        type="email"
        invalid
        describedBy="login-message"
      />
    );

    const input = screen.getByLabelText('Электронная почта');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'login-message');
  });
});
