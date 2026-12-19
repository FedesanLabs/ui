import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  :root { color-scheme: ${({ theme }) => theme.mode}; }
  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textPrimary};
    font-family: ${({ theme }) => theme.typography.fontFamily};
    font-size: ${({ theme }) => theme.typography.roles.body.fontSize};
    font-weight: ${({ theme }) => theme.typography.roles.body.fontWeight};
    line-height: ${({ theme }) => theme.typography.roles.body.lineHeight};
    letter-spacing: ${({ theme }) => theme.typography.roles.body.letterSpacing};
  }
  button, input, textarea, select { font: inherit; }
  :focus-visible {
    outline: ${({ theme }) => theme.borderWidth.medium} solid ${({ theme }) => theme.colors.focusRing};
    outline-offset: ${({ theme }) => theme.spacing[1]};
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
