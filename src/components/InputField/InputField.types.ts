import type { ComponentPropsWithRef, ReactNode } from 'react';

export type InputFieldSize = 'sm' | 'md' | 'lg';
export type InputFieldVariant = 'outline' | 'filled';
export type InputFieldType =
  'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';

export interface InputFieldProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'size' | 'type'
> {
  readonly type?: InputFieldType;
  readonly label?: string;
  readonly helperText?: string;
  readonly error?: boolean;
  readonly errorMessage?: string;
  readonly variant?: InputFieldVariant;
  readonly size?: InputFieldSize;
  /** Applies to the complete field; defaults to true. */
  readonly fullWidth?: boolean;
  /** Decorative, inert content; never cloned. */
  readonly startIcon?: ReactNode;
  /** Decorative, inert content; never cloned. */
  readonly endIcon?: ReactNode;
}
