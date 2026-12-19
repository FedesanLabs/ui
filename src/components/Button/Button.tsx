import type { ButtonProps } from './Button.types';
import {
  IconSlot,
  Label,
  LoadingIndicator,
  StyledButton,
} from './Button.styles';

/** Native action button. Render inside UIProvider; supply an accessible label. */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  startIcon,
  endIcon,
  loadingText,
  children,
  ref,
  'aria-busy': ariaBusy,
  ...nativeProps
}: ButtonProps) {
  const hasStartIcon =
    startIcon !== undefined && startIcon !== null && startIcon !== false;
  return (
    <StyledButton
      {...nativeProps}
      as="button"
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading ? true : ariaBusy}
      $variant={variant}
      $size={size}
      $fullWidth={fullWidth}
      $loading={loading}
    >
      {hasStartIcon && (
        <IconSlot aria-hidden="true" inert>
          {loading ? <LoadingIndicator $overlay={false} /> : startIcon}
        </IconSlot>
      )}
      {loading && !hasStartIcon && (
        <LoadingIndicator aria-hidden="true" $overlay />
      )}
      <Label>
        {loading && loadingText !== undefined ? loadingText : children}
      </Label>
      {endIcon !== undefined && endIcon !== null && endIcon !== false && (
        <IconSlot aria-hidden="true" inert>
          {endIcon}
        </IconSlot>
      )}
    </StyledButton>
  );
}
