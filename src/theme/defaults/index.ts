import { primitiveTokens } from '../../foundations/tokens/primitives';
import { lightTokens, darkTokens } from '../../foundations/tokens/semantic';
import type { ThemeDefinition } from '../types';

const {
  typography: t,
  spacing,
  sizing,
  radius,
  borderWidth,
  breakpoints,
  motion,
  zIndex,
} = primitiveTokens;

export const defaultTheme: ThemeDefinition = {
  spacing,
  sizing,
  radius,
  borderWidth,
  breakpoints,
  motion,
  zIndex,
  typography: {
    ...t,
    roles: {
      display: {
        fontSize: t.fontSize['3xl'],
        fontWeight: t.fontWeight.bold,
        lineHeight: t.lineHeight.tight,
        letterSpacing: t.letterSpacing.tight,
      },
      heading: {
        fontSize: t.fontSize['2xl'],
        fontWeight: t.fontWeight.semibold,
        lineHeight: t.lineHeight.tight,
        letterSpacing: t.letterSpacing.tight,
      },
      body: {
        fontSize: t.fontSize.md,
        fontWeight: t.fontWeight.regular,
        lineHeight: t.lineHeight.normal,
        letterSpacing: t.letterSpacing.normal,
      },
      label: {
        fontSize: t.fontSize.sm,
        fontWeight: t.fontWeight.medium,
        lineHeight: t.lineHeight.normal,
        letterSpacing: t.letterSpacing.normal,
      },
      caption: {
        fontSize: t.fontSize.xs,
        fontWeight: t.fontWeight.regular,
        lineHeight: t.lineHeight.normal,
        letterSpacing: t.letterSpacing.wide,
      },
    },
  },
  light: lightTokens,
  dark: darkTokens,
};
