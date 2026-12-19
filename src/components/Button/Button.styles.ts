import { css, keyframes, styled } from 'styled-components';
import type { Theme } from '../../theme/types';
import type { ButtonSize, ButtonVariant } from './Button.types';

function variants({ colors: c, borderWidth: b }: Theme) {
  return {
    primary: {
      color: c.onPrimary,
      background: c.primary,
      border: 'transparent',
      hover: css`
        background: ${c.primaryHover};
      `,
      active: css`
        background: ${c.primaryActive};
      `,
    },
    secondary: {
      color: c.onSecondary,
      background: c.secondary,
      border: 'transparent',
      hover: css`
        background: ${c.secondaryHover};
      `,
      active: css`
        background: ${c.secondaryActive};
      `,
    },
    outline: {
      color: c.textPrimary,
      background: 'transparent',
      border: c.border,
      hover: css`
        background: ${c.surfaceMuted};
        border-color: ${c.borderStrong};
      `,
      active: css`
        background: ${c.secondary};
        color: ${c.onSecondary};
      `,
    },
    ghost: {
      color: c.textPrimary,
      background: 'transparent',
      border: 'transparent',
      hover: css`
        background: ${c.surfaceMuted};
      `,
      active: css`
        background: ${c.secondary};
        color: ${c.onSecondary};
      `,
    },
    danger: {
      color: c.error.text,
      background: c.error.background,
      border: c.error.border,
      hover: css`
        box-shadow: inset 0 0 0 ${b.thin} ${c.error.border};
      `,
      active: css`
        box-shadow: inset 0 0 0 ${b.medium} ${c.error.border};
      `,
    },
  } satisfies Record<
    ButtonVariant,
    {
      color: string;
      background: string;
      border: string;
      hover: ReturnType<typeof css>;
      active: ReturnType<typeof css>;
    }
  >;
}

function sizes(theme: Theme) {
  return {
    sm: {
      fontSize: theme.typography.fontSize.sm,
      paddingBlock: theme.spacing[1],
      gap: theme.spacing[1],
    },
    md: {
      fontSize: theme.typography.roles.label.fontSize,
      paddingBlock: theme.spacing[2],
      gap: theme.spacing[2],
    },
    lg: {
      fontSize: theme.typography.fontSize.lg,
      paddingBlock: theme.spacing[3],
      gap: theme.spacing[2],
    },
  } satisfies Record<
    ButtonSize,
    { fontSize: string; paddingBlock: string; gap: string }
  >;
}

export const StyledButton = styled.button<{
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth: boolean;
  $loading: boolean;
}>`
  ${({ theme, $variant, $size, $fullWidth, $loading }) => {
    const visual = variants(theme)[$variant];
    const size = sizes(theme)[$size];
    return css`
      --button-icon-size: ${theme.sizing.icon[$size]};
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      flex: 0 1 auto;
      gap: ${size.gap};
      inline-size: ${$fullWidth ? '100%' : 'auto'};
      max-inline-size: 100%;
      min-inline-size: min(100%, ${theme.sizing.touchTarget});
      min-block-size: max(
        ${theme.sizing.control[$size]},
        ${theme.sizing.touchTarget}
      );
      padding-block: ${size.paddingBlock};
      /* Leave room for the absolutely positioned indicator without changing width. */
      padding-inline: calc(var(--button-icon-size) + ${theme.spacing[3]});
      border: ${theme.borderWidth.thin} solid ${visual.border};
      border-radius: ${theme.radius.md};
      background: ${visual.background};
      color: ${visual.color};
      font-family: ${theme.typography.fontFamily};
      font-size: ${size.fontSize};
      font-weight: ${theme.typography.roles.label.fontWeight};
      line-height: ${theme.typography.roles.label.lineHeight};
      letter-spacing: ${theme.typography.roles.label.letterSpacing};
      text-align: center;
      text-decoration: none;
      cursor: ${$loading ? 'progress' : 'pointer'};
      transition-property: background-color, color, border-color, box-shadow;
      transition-duration: ${theme.motion.defaultTransition.duration};
      transition-timing-function: ${theme.motion.defaultTransition.easing};

      @media (hover: hover) {
        &:not(:disabled):hover {
          ${visual.hover}
        }
      }
      &:not(:disabled):active {
        ${visual.active}
      }
      &:focus-visible {
        outline: ${theme.borderWidth.medium} solid ${theme.colors.focusRing};
        outline-offset: ${theme.spacing[1]};
      }
      ${
        !$loading &&
        css`
          &:disabled {
            background: ${theme.colors.disabledBackground};
            color: ${theme.colors.textDisabled};
            border-color: ${theme.colors.borderDisabled};
            cursor: not-allowed;
          }
        `
      }
      @media (prefers-reduced-motion: reduce) {
        transition-duration: ${theme.motion.duration.instant};
      }
    `;
  }}
`;

export const Label = styled.span`
  min-inline-size: 0;
  overflow-wrap: anywhere;
`;

export const IconSlot = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 var(--button-icon-size);
  inline-size: var(--button-icon-size);
  block-size: var(--button-icon-size);
  pointer-events: none;
  & > svg,
  & > img {
    inline-size: 100%;
    block-size: 100%;
  }
`;

const spin = keyframes`to { transform: rotate(360deg); }`;

export const LoadingIndicator = styled.span<{ $overlay: boolean }>`
  display: block;
  box-sizing: border-box;
  inline-size: var(--button-icon-size);
  block-size: var(--button-icon-size);
  flex-shrink: 0;
  border: ${({ theme }) => theme.borderWidth.medium} solid currentColor;
  border-inline-end-color: transparent;
  border-radius: ${({ theme }) => theme.radius.full};
  animation: ${spin} calc(${({ theme }) => theme.motion.duration.slow} * 2)
    ${({ theme }) => theme.motion.easing.linear} infinite;
  ${({ $overlay, theme }) =>
    $overlay &&
    css`
      position: absolute;
      inset-inline-start: ${theme.spacing[2]};
      top: calc(50% - var(--button-icon-size) / 2);
    `}
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
