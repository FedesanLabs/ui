import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { InputField, UIProvider } from '../src';

it('keeps generated input and supporting-text identifiers consistent during hydration', async () => {
  const tree = (
    <UIProvider mode="light" globalStyles={false}>
      <InputField label="Nombre" helperText="Ayuda" defaultValue="Inicial" />
      <InputField label="Otro" errorMessage="Error" />
    </UIProvider>
  );
  const container = document.createElement('div');
  container.innerHTML = renderToString(tree);
  const ids = Array.from(container.querySelectorAll('input'), (input) => [
    input.id,
    input.getAttribute('aria-describedby'),
  ]);
  const recoverable = vi.fn();
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await act(async () => {
      root = hydrateRoot(container, tree, { onRecoverableError: recoverable });
    });
    expect(
      Array.from(container.querySelectorAll('input'), (input) => [
        input.id,
        input.getAttribute('aria-describedby'),
      ]),
    ).toEqual(ids);
    expect(container.querySelector('input')).toHaveValue('Inicial');
    expect(recoverable).not.toHaveBeenCalled();
  } finally {
    await act(async () => root?.unmount());
  }
});
