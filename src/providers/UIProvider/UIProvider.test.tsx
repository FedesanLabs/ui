import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useTheme } from 'styled-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  UIProvider,
  createTheme,
  defaultTheme,
  useColorMode,
} from '../../index';

let dark = false;
let change: (() => void) | undefined;
const remove = vi.fn();
const add = vi.fn((_event: string, listener: () => void) => {
  change = listener;
});

function Probe() {
  const { mode, resolvedMode, setMode } = useColorMode();
  const theme = useTheme();
  return (
    <>
      <output data-testid="appearance">
        {mode}/{resolvedMode}
      </output>
      <output data-testid="tokens">
        {theme.colors.primary}|{theme.radius.md}|{theme.typography.fontFamily}
      </output>
      <output data-testid="theme-mode">{theme.mode}</output>
      <button onClick={() => setMode('dark')}>Dark</button>
      <button onClick={() => setMode('light')}>Light</button>
      <button onClick={() => setMode('system')}>System</button>
    </>
  );
}

beforeEach(() => {
  dark = false;
  change = undefined;
  add.mockClear();
  remove.mockClear();
  localStorage.clear();
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return dark;
      },
      addEventListener: add,
      removeEventListener: remove,
    })),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('UIProvider and useColorMode', () => {
  it('defaults to system mode and a complete default theme', () => {
    render(
      <UIProvider>
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('system/light');
    expect(screen.getByTestId('tokens')).toHaveTextContent(
      defaultTheme.light.colors.primary,
    );
  });

  it.each(['light', 'dark'] as const)(
    'resolves explicit %s mode and shared custom tokens',
    (mode) => {
      const theme = createTheme({
        radius: { md: '12px' },
        [mode]: { colors: { primary: '#123456' } },
      });
      render(
        <UIProvider theme={theme} defaultMode={mode}>
          <Probe />
        </UIProvider>,
      );
      expect(screen.getByTestId('appearance')).toHaveTextContent(
        `${mode}/${mode}`,
      );
      expect(screen.getByTestId('tokens')).toHaveTextContent('#123456|12px');
      expect(screen.getByTestId('theme-mode')).toHaveTextContent(mode);
      expect(add).not.toHaveBeenCalled();
    },
  );

  it('follows system changes and removes listeners on unmount', () => {
    dark = true;
    const { unmount } = render(
      <UIProvider>
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('system/dark');
    act(() => {
      dark = false;
      change?.();
    });
    expect(screen.getByTestId('appearance')).toHaveTextContent('system/light');
    unmount();
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('supports uncontrolled updates, callbacks and returning to system', () => {
    const callback = vi.fn();
    render(
      <UIProvider defaultMode="light" onModeChange={callback}>
        <Probe />
      </UIProvider>,
    );
    fireEvent.click(screen.getByText('Dark'));
    expect(screen.getByTestId('appearance')).toHaveTextContent('dark/dark');
    expect(callback).toHaveBeenCalledWith('dark');
    fireEvent.click(screen.getByText('System'));
    expect(screen.getByTestId('appearance')).toHaveTextContent('system/light');
    expect(add).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Light'));
    expect(remove).toHaveBeenCalled();
  });

  it('keeps the consumer as source of truth in controlled mode', () => {
    const callback = vi.fn();
    const { rerender } = render(
      <UIProvider mode="light" defaultMode="dark" onModeChange={callback}>
        <Probe />
      </UIProvider>,
    );
    fireEvent.click(screen.getByText('Dark'));
    expect(callback).toHaveBeenCalledWith('dark');
    expect(screen.getByTestId('appearance')).toHaveTextContent('light/light');
    rerender(
      <UIProvider mode="dark" onModeChange={callback}>
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('dark/dark');
  });

  it('reads valid stored preference and persists the selection, including system', async () => {
    localStorage.setItem('example:appearance', 'dark');
    render(
      <UIProvider persistMode storageKey="example:appearance">
        <Probe />
      </UIProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId('appearance')).toHaveTextContent('dark/dark'),
    );
    fireEvent.click(screen.getByText('System'));
    expect(localStorage.getItem('example:appearance')).toBe('system');
  });

  it('ignores invalid storage values and isolates application keys', () => {
    localStorage.setItem('other:appearance', 'dark');
    localStorage.setItem('example:appearance', 'invalid');
    render(
      <UIProvider
        defaultMode="light"
        persistMode
        storageKey="example:appearance"
      >
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('light/light');
    expect(localStorage.getItem('other:appearance')).toBe('dark');
  });

  it('does not read or write storage unless opted in', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem');
    const set = vi.spyOn(Storage.prototype, 'setItem');
    render(
      <UIProvider mode="dark" storageKey="example:appearance">
        <Probe />
      </UIProvider>,
    );
    expect(get).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it('persists controlled preference only after an explicit opt-in and ignores stored mode', () => {
    localStorage.setItem('example:appearance', 'light');
    render(
      <UIProvider mode="dark" persistMode storageKey="example:appearance">
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('dark/dark');
    expect(localStorage.getItem('example:appearance')).toBe('dark');
  });

  it('survives read/write storage errors', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <UIProvider persistMode storageKey="example:appearance">
        <Probe />
      </UIProvider>,
    );
    fireEvent.click(screen.getByText('Dark'));
    expect(screen.getByTestId('appearance')).toHaveTextContent('dark/dark');
  });

  it('requires an application storage key for persistence', () => {
    expect(() =>
      render(
        <UIProvider persistMode>
          <Probe />
        </UIProvider>,
      ),
    ).toThrow('storageKey');
  });

  it('falls back to light when matchMedia is absent', () => {
    vi.stubGlobal('matchMedia', undefined);
    render(
      <UIProvider>
        <Probe />
      </UIProvider>,
    );
    expect(screen.getByTestId('appearance')).toHaveTextContent('system/light');
  });

  it('can disable all global styles', () => {
    const before = document.head.innerHTML;
    render(
      <UIProvider globalStyles={false}>
        <Probe />
      </UIProvider>,
    );
    expect(document.head.innerHTML).toBe(before);
  });

  it('throws a descriptive error when the hook is outside the provider', () => {
    expect(() => render(<Probe />)).toThrow(
      'useColorMode must be used within a UIProvider',
    );
  });
});
