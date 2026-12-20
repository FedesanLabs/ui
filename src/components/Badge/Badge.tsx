import type { BadgeProps } from './Badge.types';
import { BadgeDot, BadgeIcon, BadgeRoot } from './Badge.styles';

const hasContent = (value: unknown) =>
  value !== undefined && value !== null && value !== false;

/** Compact presentational label. It does not add a role, focus target, or interaction. */
export function Badge({
  color = 'neutral',
  variant = 'soft',
  size = 'md',
  dot = false,
  startIcon,
  endIcon,
  ref,
  children,
  ...nativeProps
}: BadgeProps) {
  const hasStartIcon = hasContent(startIcon);
  return (
    <BadgeRoot
      ref={ref}
      $color={color}
      $variant={variant}
      $size={size}
      {...nativeProps}
    >
      {hasStartIcon ? (
        <BadgeIcon aria-hidden="true" inert>
          {startIcon}
        </BadgeIcon>
      ) : dot ? (
        <BadgeDot aria-hidden="true" />
      ) : null}
      {children}
      {hasContent(endIcon) && (
        <BadgeIcon aria-hidden="true" inert>
          {endIcon}
        </BadgeIcon>
      )}
    </BadgeRoot>
  );
}
