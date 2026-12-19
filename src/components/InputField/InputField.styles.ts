import { css, styled } from 'styled-components';
import type { InputFieldSize, InputFieldVariant } from './InputField.types';

export const Field = styled.div<{ $fullWidth: boolean }>`
  display: inline-flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
  inline-size: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'fit-content')};
  max-inline-size: 100%;
  min-inline-size: 0;
  vertical-align: top;
  font-family: ${({ theme }) => theme.typography.fontFamily};
`;

export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.roles.label.fontSize};
  font-weight: ${({ theme }) => theme.typography.roles.label.fontWeight};
  line-height: ${({ theme }) => theme.typography.roles.label.lineHeight};
  letter-spacing: ${({ theme }) => theme.typography.roles.label.letterSpacing};
  overflow-wrap: anywhere;
`;

export const RequiredIndicator = styled.span`
  margin-inline-start: ${({ theme }) => theme.spacing[1]};
`;

export const Control = styled.div<{
  $variant: InputFieldVariant;
  $size: InputFieldSize;
  $hasError: boolean;
  $disabled: boolean;
  $readOnly: boolean;
}>`
  ${({ theme, $variant, $size, $hasError, $disabled, $readOnly }) => {
    const sizes = {
      sm: {
        fontSize: theme.typography.fontSize.sm,
        paddingBlock: theme.spacing[1],
        paddingInline: theme.spacing[3],
        gap: theme.spacing[1],
      },
      md: {
        fontSize: theme.typography.roles.label.fontSize,
        paddingBlock: theme.spacing[2],
        paddingInline: theme.spacing[4],
        gap: theme.spacing[2],
      },
      lg: {
        fontSize: theme.typography.fontSize.lg,
        paddingBlock: theme.spacing[3],
        paddingInline: theme.spacing[5],
        gap: theme.spacing[2],
      },
    };
    const size = sizes[$size];
    const background = $disabled
      ? theme.colors.disabledBackground
      : $readOnly || $variant === 'filled'
        ? theme.colors.surfaceMuted
        : theme.colors.surface;
    const border = $disabled
      ? theme.colors.borderDisabled
      : $hasError
        ? theme.colors.error.border
        : theme.colors.border;
    return css`
      --field-icon-size: ${theme.sizing.icon[$size]};
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: ${size.gap};
      inline-size: 100%;
      min-inline-size: 0;
      min-block-size: max(
        ${theme.sizing.control[$size]},
        ${theme.sizing.touchTarget}
      );
      padding: ${size.paddingBlock} ${size.paddingInline};
      border: ${theme.borderWidth.thin}
        ${$readOnly && !$disabled ? 'dashed' : 'solid'} ${border};
      border-radius: ${theme.radius.md};
      background: ${background};
      color: ${$disabled ? theme.colors.textDisabled : theme.colors.textPrimary};
      font-size: ${size.fontSize};
      font-weight: ${theme.typography.roles.label.fontWeight};
      line-height: ${theme.typography.roles.label.lineHeight};
      letter-spacing: ${theme.typography.roles.label.letterSpacing};
      cursor: ${$disabled ? 'not-allowed' : 'text'};
      transition-property: border-color, background-color;
      transition-duration: ${theme.motion.defaultTransition.duration};
      transition-timing-function: ${theme.motion.defaultTransition.easing};
      ${
        !$disabled &&
        css`
          @media (hover: hover) {
            &:hover {
              border-color: ${$hasError ? theme.colors.error.border : theme.colors.borderStrong};
            }
          }
          &:focus-within {
            border-color: ${$hasError ? theme.colors.error.border : theme.colors.focusRing};
            outline: ${theme.borderWidth.medium} solid ${theme.colors.focusRing};
            outline-offset: ${theme.spacing[1]};
          }
        `
      }
      @media (prefers-reduced-motion: reduce) {
        transition-duration: ${theme.motion.duration.instant};
      }
    `;
  }}
`;

export const NativeInput = styled.input`
  box-sizing: border-box;
  flex: 1 1 0;
  inline-size: 100%;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  cursor: inherit;
  /* Control supplies an always-visible focus-within alternative. */
  &:focus,
  &:focus-visible {
    outline: none;
  }
  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
    opacity: 1;
  }
  &:disabled::placeholder {
    color: ${({ theme }) => theme.colors.textDisabled};
  }
`;

export const IconSlot = styled.span<{ $error?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 var(--field-icon-size);
  inline-size: var(--field-icon-size);
  block-size: var(--field-icon-size);
  color: ${({ theme, $error }) => ($error ? theme.colors.error.text : 'inherit')};
  pointer-events: none;
  & > svg,
  & > img {
    inline-size: 100%;
    block-size: 100%;
  }
`;

export const SupportingText = styled.p<{ $hasError: boolean }>`
  margin: 0;
  color: ${({ theme, $hasError }) => ($hasError ? theme.colors.error.text : theme.colors.textSecondary)};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  overflow-wrap: anywhere;
`;
