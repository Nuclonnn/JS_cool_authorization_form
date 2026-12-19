import type { ComponentPropsWithRef } from 'react';

interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  id: string;
  label: string;
  invalid?: boolean;
  describedBy?: string;
}

export function TextField({
  id,
  label,
  invalid = false,
  describedBy,
  ref,
  ...inputProps
}: TextFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        ref={ref}
        id={id}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={invalid && describedBy ? describedBy : undefined}
      />
    </div>
  );
}
