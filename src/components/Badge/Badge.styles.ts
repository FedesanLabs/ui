import { css, styled } from 'styled-components';
import type { Theme } from '../../theme/types';
import type { BadgeColor, BadgeSize, BadgeVariant } from './Badge.types';

function appearance(theme: Theme, color: BadgeColor) {
  const { colors: c } = theme;
  const intent = {
    neutral: {
      main: c.textSecondary,
      onMain: c.textInverse,
      text: c.textPrimary,
      background: c.surfaceMuted,
      border: c.border,
    },
    primary: {
      main: c.primary,
      onMain: c.onPrimary,
      text: c.primary,
      background: c.surfaceMuted,
      border: c.primary,
    },
    secondary: {
      main: c.secondary,
      onMain: c.onSecondary,
      text: c.textPrimary,
      background: c.surfaceMuted,
      border: c.borderStrong,
    },
    success: c.success,
    warning: c.warning,
    error: c.error,
    info: c.info,
  } satisfies Record<
    BadgeColor,
    {
      main: string;
      onMain: string;
      text: string;
      background: string;
      border: string;
    }
  >;
  const selected = intent[color];
  return {
    soft: {
      background: selected.background,
      color: selected.text,
      border: 'transparent',
      dot: selected.main,
    },
    solid: {
      background: selected.main,
      color: selected.onMain,
      border: 'transparent',
      dot: selected.onMain,
    },
    outline: {
      background: 'transparent',
      color: selected.text,
      border: selected.border,
      dot: selected.main,
    },
  } satisfies Record<
    BadgeVariant,
    { background: string; color: string; border: string; dot: string }
  >;
}

function sizing(theme: Theme) {
  return {
    sm: {
      fontSize: theme.typography.fontSize.xs,
      paddingBlock: theme.spacing[0],
      paddingInline: theme.spacing[2],
      gap: theme.spacing[1],
      icon: theme.typography.fontSize.xs,
      dot: theme.spacing[1],
    },
    md: {
      fontSize: theme.typography.fontSize.sm,
      paddingBlock: theme.spacing[1],
      paddingInline: theme.spacing[3],
      gap: theme.spacing[1],
      icon: theme.typography.fontSize.sm,
      dot: theme.spacing[2],
    },
    lg: {
      fontSize: theme.typography.fontSize.md,
      paddingBlock: theme.spacing[1],
      paddingInline: theme.spacing[4],
      gap: theme.spacing[2],
      icon: theme.typography.fontSize.md,
      dot: theme.spacing[2],
    },
  } satisfies Record<
    BadgeSize,
    {
      fontSize: string;
      paddingBlock: string;
      paddingInline: string;
      gap: string;
      icon: string;
      dot: string;
    }
  >;
}

export const BadgeRoot = styled.span<{
  $color: BadgeColor;
  $variant: BadgeVariant;
  $size: BadgeSize;
}>`
  ${({ theme, $color, $variant, $size }) => {
    const visual = appearance(theme, $color)[$variant];
    const size = sizing(theme)[$size];
    return css`
      --badge-icon-size: ${size.icon};
      --badge-dot-size: ${size.dot};
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
      flex: 0 1 auto;
      gap: ${size.gap};
      max-inline-size: 100%;
      padding: ${size.paddingBlock} ${size.paddingInline};
      border: ${theme.borderWidth.thin} solid ${visual.border};
      border-radius: ${theme.radius.full};
      background: ${visual.background};
      color: ${visual.color};
      font-family: ${theme.typography.fontFamily};
      font-size: ${size.fontSize};
      font-weight: ${theme.typography.roles.label.fontWeight};
      line-height: ${theme.typography.roles.label.lineHeight};
      letter-spacing: ${theme.typography.roles.label.letterSpacing};
      overflow-wrap: anywhere;
      --badge-dot-color: ${visual.dot};
    `;
  }}
`;

export const BadgeIcon = styled.span`
  display: inline-flex;
  flex: 0 0 var(--badge-icon-size);
  align-items: center;
  justify-content: center;
  inline-size: var(--badge-icon-size);
  block-size: var(--badge-icon-size);
  pointer-events: none;
  & > svg,
  & > img {
    inline-size: 100%;
    block-size: 100%;
  }
`;

export const BadgeDot = styled.span`
  flex: 0 0 var(--badge-dot-size);
  inline-size: var(--badge-dot-size);
  block-size: var(--badge-dot-size);
  border-radius: ${({ theme }) => theme.radius.full};
  background: var(--badge-dot-color);
`;
