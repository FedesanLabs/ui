import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';
import { GlobalStyles } from '../../foundations/GlobalStyles';
import { defaultTheme } from '../../theme/defaults';
import type {
  ColorMode,
  ColorModeContextValue,
  ResolvedColorMode,
  Theme,
  ThemeDefinition,
} from '../../theme/types';
import { ColorModeContext } from './ColorModeContext';

export interface UIProviderProps {
  readonly children: ReactNode;
  readonly theme?: ThemeDefinition;
  readonly defaultMode?: ColorMode;
  readonly mode?: ColorMode;
  readonly onModeChange?: (mode: ColorMode) => void;
  /** Defaults to true. Disable when the host owns document styles. */
  readonly globalStyles?: boolean;
  /** Explicit opt-in, including for controlled mode. */
  readonly persistMode?: boolean;
  /** Required when persistence is enabled, to isolate applications. */
  readonly storageKey?: string;
}

const query = '(prefers-color-scheme: dark)';
const serverSnapshot = (): ResolvedColorMode => 'light';
function systemSnapshot(): ResolvedColorMode {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(query).matches
    ? 'dark'
    : 'light';
}
function subscribeSystem(notify: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
    return () => {};
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
const subscribeNothing = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const noStoredMode = () => undefined;
function subscribeStorage(notify: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', notify);
  return () => window.removeEventListener('storage', notify);
}
function isMode(value: unknown): value is ColorMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function UIProvider({
  children,
  theme = defaultTheme,
  defaultMode = 'system',
  mode: controlledMode,
  onModeChange,
  globalStyles = true,
  persistMode = false,
  storageKey,
}: UIProviderProps) {
  if (persistMode && !storageKey?.trim())
    throw new Error(
      'UIProvider requires a unique storageKey when persistMode is enabled.',
    );
  const [initialMode] = useState(defaultMode);
  const [internalMode, setInternalMode] = useState<ColorMode>();
  const readStoredMode = useCallback(() => {
    if (
      !persistMode ||
      !storageKey ||
      controlledMode !== undefined ||
      typeof window === 'undefined'
    )
      return undefined;
    try {
      const stored = window.localStorage.getItem(storageKey);
      return isMode(stored) ? stored : undefined;
    } catch {
      return undefined;
    }
  }, [persistMode, storageKey, controlledMode]);
  // React uses the deterministic server snapshot throughout hydration.
  const storedMode = useSyncExternalStore(
    persistMode ? subscribeStorage : subscribeNothing,
    readStoredMode,
    noStoredMode,
  );
  const ready = useSyncExternalStore(
    subscribeNothing,
    clientReady,
    serverReady,
  );
  const mode = controlledMode ?? internalMode ?? storedMode ?? initialMode;
  const systemMode = useSyncExternalStore(
    mode === 'system' ? subscribeSystem : subscribeNothing,
    systemSnapshot,
    serverSnapshot,
  );
  const resolvedMode = mode === 'system' ? systemMode : mode;

  useEffect(() => {
    if (!ready || !persistMode || !storageKey || typeof window === 'undefined')
      return;
    try {
      window.localStorage.setItem(storageKey, mode);
    } catch {
      /* Optional storage must never break rendering. */
    }
  }, [persistMode, storageKey, ready, mode]);

  const setMode = useCallback(
    (next: ColorMode) => {
      if (controlledMode === undefined) setInternalMode(next);
      onModeChange?.(next);
    },
    [controlledMode, onModeChange],
  );

  const activeTheme = useMemo<Theme>(() => {
    const { light, dark, ...shared } = theme;
    return {
      ...shared,
      ...(resolvedMode === 'dark' ? dark : light),
      mode: resolvedMode,
    };
  }, [theme, resolvedMode]);
  const context = useMemo<ColorModeContextValue>(
    () => ({ mode, resolvedMode, setMode }),
    [mode, resolvedMode, setMode],
  );

  return (
    <ColorModeContext.Provider value={context}>
      <ThemeProvider theme={activeTheme}>
        {globalStyles && <GlobalStyles />}
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}
