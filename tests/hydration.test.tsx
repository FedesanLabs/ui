import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { UIProvider, useColorMode } from '../src';

it('hydrates with the server fallback before applying persisted and system preferences', async () => {
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
  localStorage.setItem('hydration:appearance', 'dark');
  function Probe() {
    const { mode, resolvedMode } = useColorMode();
    return (
      <span>
        {mode}/{resolvedMode}
      </span>
    );
  }
  const tree = (
    <UIProvider
      persistMode
      storageKey="hydration:appearance"
      globalStyles={false}
    >
      <Probe />
    </UIProvider>
  );
  const container = document.createElement('div');
  container.innerHTML = renderToString(tree);
  expect(container.textContent).toBe('system/light');
  const errors = vi.fn();
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await act(async () => {
      root = hydrateRoot(container, tree, { onRecoverableError: errors });
    });
    expect(container.textContent).toBe('dark/dark');
    expect(localStorage.getItem('hydration:appearance')).toBe('dark');
    expect(errors).not.toHaveBeenCalled();
  } finally {
    await act(async () => root?.unmount());
    if (original) Object.defineProperty(window, 'matchMedia', original);
    else Reflect.deleteProperty(window, 'matchMedia');
    localStorage.removeItem('hydration:appearance');
  }
});
