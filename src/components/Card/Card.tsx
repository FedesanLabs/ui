import type {
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardTitleProps,
} from './Card.types';
import {
  CardContentRoot,
  CardDescriptionRoot,
  CardFooterRoot,
  CardHeaderRoot,
  CardRoot,
  CardTitleRoot,
} from './Card.styles';

export function CardHeader({ ref, ...props }: CardHeaderProps) {
  return <CardHeaderRoot ref={ref} {...props} />;
}

export function CardTitle({ as = 'h3', ref, ...props }: CardTitleProps) {
  return <CardTitleRoot as={as} ref={ref} {...props} />;
}

export function CardDescription({ ref, ...props }: CardDescriptionProps) {
  return <CardDescriptionRoot ref={ref} {...props} />;
}

export function CardContent({ ref, ...props }: CardContentProps) {
  return <CardContentRoot ref={ref} {...props} />;
}

export function CardFooter({
  align = 'start',
  ref,
  ...props
}: CardFooterProps) {
  return <CardFooterRoot ref={ref} $align={align} {...props} />;
}

function CardRootComponent({
  variant = 'outline',
  padding = 'md',
  fullWidth = true,
  ref,
  ...props
}: CardProps) {
  return (
    <CardRoot
      ref={ref}
      $variant={variant}
      $padding={padding}
      $fullWidth={fullWidth}
      {...props}
    />
  );
}

/** Presentational container with optional composable sections. */
export const Card = Object.assign(CardRootComponent, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
});
