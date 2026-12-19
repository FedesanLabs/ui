import type { ComponentPropsWithRef, ReactNode } from 'react';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** Visual emphasis. Defaults to primary. */
  readonly variant?: ButtonVariant;
  /** Token-based sizing; all sizes retain the minimum touch target. Defaults to md. */
  readonly size?: ButtonSize;
  /** Disables native activation, sets aria-busy and shows a decorative indicator. */
  readonly loading?: boolean;
  /** Occupies the available inline width. Defaults to false. */
  readonly fullWidth?: boolean;
  /** Decorative content; replaced by the indicator during loading. */
  readonly startIcon?: ReactNode;
  /** Decorative content displayed after the label, including during loading. */
  readonly endIcon?: ReactNode;
  /** Optional loading label. Without it, children remain unchanged. */
  readonly loadingText?: string;
}
