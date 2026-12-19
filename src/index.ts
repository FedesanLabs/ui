import './theme/styled';

export { UIProvider } from './providers/UIProvider';
export type { UIProviderProps } from './providers/UIProvider';
export { useColorMode } from './hooks';
export { createTheme, defaultTheme } from './theme';
export type * from './theme/types';
export {
  GlobalStyles,
  primitiveTokens,
  lightTokens,
  darkTokens,
} from './foundations';
export type { PrimitiveTokens } from './foundations';
