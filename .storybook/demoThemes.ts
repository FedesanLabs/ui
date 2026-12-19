import { createTheme, defaultTheme } from '../src';

/** Development-only examples. Never exported from the package. */
export const demoThemes = {
  fedesan: defaultTheme,
  atelier: createTheme({
    light: {
      colors: {
        primary: '#5b21b6',
        onPrimary: '#ffffff',
        primaryHover: '#4c1d95',
        primaryActive: '#3b0764',
        focusRing: '#6d28d9',
      },
    },
    dark: {
      colors: {
        primary: '#c4b5fd',
        onPrimary: '#2e1065',
        primaryHover: '#ddd6fe',
        primaryActive: '#ede9fe',
        focusRing: '#c4b5fd',
      },
    },
    radius: { md: '1rem', lg: '1.5rem' },
  }),
  editorial: createTheme({
    typography: {
      fontFamily: 'Georgia, serif',
      headingFontFamily: 'Georgia, serif',
    },
    radius: { xs: '0', sm: '0', md: '0', lg: '0.125rem', xl: '0.25rem' },
    light: {
      colors: {
        primary: '#9a3412',
        onPrimary: '#ffffff',
        primaryHover: '#7c2d12',
        primaryActive: '#431407',
        focusRing: '#9a3412',
      },
    },
    dark: {
      colors: {
        primary: '#fdba74',
        onPrimary: '#431407',
        primaryHover: '#fed7aa',
        primaryActive: '#ffedd5',
        focusRing: '#fdba74',
      },
    },
  }),
};
