// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { describe, expect, it } from 'vitest';

describe('SSR without browser globals', () => {
  it('imports the public entry and renders a deterministic light fallback', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    const { UIProvider, useColorMode } = await import('../src');
    function Probe() {
      const { mode, resolvedMode } = useColorMode();
      return (
        <span>
          {mode}/{resolvedMode}
        </span>
      );
    }
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <UIProvider persistMode storageKey="ssr:appearance">
            <Probe />
          </UIProvider>,
        ),
      );
      expect(html).toContain('system');
      expect(html).toContain('light');
      const css = sheet.getStyleTags();
      expect(css).toContain('color-scheme:light');
      expect(css).toContain('prefers-reduced-motion');
      expect(css).toContain(':focus-visible');
      expect(css).toContain('box-sizing:border-box');
    } finally {
      sheet.seal();
    }
    expect(
      renderToString(
        <UIProvider mode="dark" globalStyles={false}>
          SSR
        </UIProvider>,
      ),
    ).toBe('SSR');
  });
});
