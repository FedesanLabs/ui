import type { ComponentPropsWithRef, ReactNode } from 'react';

export type BadgeColor =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
export type BadgeVariant = 'soft' | 'solid' | 'outline';
export type BadgeSize = 'sm' | 'md' | 'lg';

/** Compact, non-interactive visual label. Icon slots are decorative. */
export interface BadgeProps extends Omit<
  ComponentPropsWithRef<'span'>,
  'color'
> {
  readonly color?: BadgeColor;
  readonly variant?: BadgeVariant;
  readonly size?: BadgeSize;
  readonly startIcon?: ReactNode;
  readonly endIcon?: ReactNode;
  /** Shows a decorative dot unless startIcon is supplied. */
  readonly dot?: boolean;
}
