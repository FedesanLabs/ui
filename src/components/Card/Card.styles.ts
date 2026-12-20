import { css, styled } from 'styled-components';
import type { CardFooterAlign, CardPadding, CardVariant } from './Card.types';

export const CardRoot = styled.div<{
  $variant: CardVariant;
  $padding: CardPadding;
  $fullWidth: boolean;
}>`
  ${({ theme, $variant, $padding, $fullWidth }) => {
    const padding = {
      none: theme.spacing[0],
      sm: theme.spacing[3],
      md: theme.spacing[4],
      lg: theme.spacing[6],
    }[$padding];
    const appearances = {
      outline: {
        background: theme.colors.surface,
        border: `${theme.borderWidth.thin} solid ${theme.colors.border}`,
        shadow: theme.shadows.none,
      },
      filled: {
        background: theme.colors.surfaceMuted,
        border: `${theme.borderWidth.thin} solid transparent`,
        shadow: theme.shadows.none,
      },
      elevated: {
        background: theme.colors.surfaceElevated,
        border: `${theme.borderWidth.thin} solid ${theme.colors.border}`,
        shadow: theme.shadows.md,
      },
    }[$variant];
    return css`
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: ${theme.spacing[4]};
      inline-size: ${$fullWidth ? '100%' : 'fit-content'};
      max-inline-size: 100%;
      min-inline-size: 0;
      padding: ${padding};
      border: ${appearances.border};
      border-radius: ${theme.radius.md};
      background: ${appearances.background};
      box-shadow: ${appearances.shadow};
      color: ${theme.colors.textPrimary};
      font-family: ${theme.typography.fontFamily};
    `;
  }}
`;

export const CardHeaderRoot = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]};
  min-inline-size: 0;
`;

export const CardTitleRoot = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${({ theme }) => theme.typography.headingFontFamily};
  font-size: ${({ theme }) => theme.typography.roles.heading.fontSize};
  font-weight: ${({ theme }) => theme.typography.roles.heading.fontWeight};
  line-height: ${({ theme }) => theme.typography.roles.heading.lineHeight};
  letter-spacing: ${({ theme }) => theme.typography.roles.heading.letterSpacing};
  overflow-wrap: anywhere;
`;

export const CardDescriptionRoot = styled.p`
  flex-basis: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.roles.body.fontSize};
  font-weight: ${({ theme }) => theme.typography.roles.body.fontWeight};
  line-height: ${({ theme }) => theme.typography.roles.body.lineHeight};
  letter-spacing: ${({ theme }) => theme.typography.roles.body.letterSpacing};
  overflow-wrap: anywhere;
`;

export const CardContentRoot = styled.div`
  min-inline-size: 0;
`;

export const CardFooterRoot = styled.div<{ $align: CardFooterAlign }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: ${({ $align }) =>
    ({
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      between: 'space-between',
    })[$align]};
  gap: ${({ theme }) => theme.spacing[3]};
  min-inline-size: 0;
`;
