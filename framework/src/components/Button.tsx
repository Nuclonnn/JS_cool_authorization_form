import type { ComponentPropsWithRef } from 'react';

type ButtonVariant = 'default' | 'social' | 'link';

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
}

export function Button({
  variant = 'default',
  type = 'button',
  className,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const variantClass =
    variant === 'link' ? 'footer-link' : variant === 'social' ? 'btn social-btn' : 'btn';
  const classes = [variantClass, className ?? ''].filter(Boolean).join(' ');

  return (
    <button ref={ref} type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
