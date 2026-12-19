import { useContext } from 'react';
import { ColorModeContext } from '../providers/UIProvider/ColorModeContext';
import type { ColorModeContextValue } from '../theme/types';

export function useColorMode(): ColorModeContextValue {
  const context = useContext(ColorModeContext);
  if (!context)
    throw new Error('useColorMode must be used within a UIProvider.');
  return context;
}
