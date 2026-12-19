// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { expect, it } from 'vitest';
import { InputField, UIProvider } from '../src';

it('renders InputField with unique associated identifiers and styles without browser APIs', () => {
  expect(typeof window).toBe('undefined');
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <UIProvider globalStyles={false}>
          <InputField label="Nombre" helperText="Ayuda" />
          <InputField label="Referencia" readOnly defaultValue="REF" />
        </UIProvider>,
      ),
    );
    const labelIds = Array.from(
      html.matchAll(/<label[^>]*for="([^"]+)"/g),
      (match) => match[1],
    );
    expect(labelIds).toHaveLength(2);
    expect(new Set(labelIds).size).toBe(2);
    for (const id of labelIds) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('aria-describedby=');
    expect(html).toMatch(/readonly=/i);
    expect(sheet.getStyleTags()).toContain(':focus-within');
    expect(sheet.getStyleTags()).toContain('prefers-reduced-motion');
  } finally {
    sheet.seal();
  }
});
