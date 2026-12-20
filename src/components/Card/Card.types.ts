import type { ComponentPropsWithRef } from 'react';

export type CardVariant = 'outline' | 'filled' | 'elevated';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardFooterAlign = 'start' | 'center' | 'end' | 'between';
export type CardTitleElement = 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span';

export interface CardProps extends ComponentPropsWithRef<'div'> {
  readonly variant?: CardVariant;
  readonly padding?: CardPadding;
  /** Occupies its container's available inline size; defaults to true. */
  readonly fullWidth?: boolean;
}

export type CardHeaderProps = ComponentPropsWithRef<'div'>;
export type CardContentProps = ComponentPropsWithRef<'div'>;

export interface CardTitleProps extends Omit<
  ComponentPropsWithRef<'h3'>,
  'as'
> {
  /** Heading level or a non-semantic inline title; defaults to h3. */
  readonly as?: CardTitleElement;
}

export type CardDescriptionProps = ComponentPropsWithRef<'p'>;

export interface CardFooterProps extends ComponentPropsWithRef<'div'> {
  /** Logical alignment for wrapped footer content; defaults to start. */
  readonly align?: CardFooterAlign;
}
