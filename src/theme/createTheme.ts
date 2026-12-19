import { defaultTheme } from './defaults';
import { mergeTokens } from '../utils/mergeTokens';
import type { ThemeDefinition, ThemeOverrides } from './types';

/** Deeply clones defaults and merges known tokens without mutating either input. */
export function createTheme(overrides: ThemeOverrides = {}): ThemeDefinition {
  return mergeTokens(defaultTheme, overrides);
}
