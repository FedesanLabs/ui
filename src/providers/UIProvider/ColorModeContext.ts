import { createContext } from 'react';
import type { ColorModeContextValue } from '../../theme/types';

export const ColorModeContext = createContext<
  ColorModeContextValue | undefined
>(undefined);
