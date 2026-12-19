import { describe, expect, it } from 'vitest';
import { createTheme, defaultTheme } from '../index';
import type { ThemeOverrides } from '../index';

describe('createTheme', () => {
  it('creates a complete independent default definition', () => {
    const result = createTheme();
    expect(result).toEqual(defaultTheme);
    expect(result).not.toBe(defaultTheme);
    expect(result.light.colors).not.toBe(defaultTheme.light.colors);
    expect(result.typography.roles).not.toBe(defaultTheme.typography.roles);
  });

  it('deeply merges shared tokens and independent mode overrides', () => {
    const overrides: ThemeOverrides = {
      radius: { md: '12px' },
      typography: { roles: { body: { lineHeight: 1.7 } } },
      light: { colors: { primary: '#123456', success: { text: '#234567' } } },
      dark: { colors: { primary: '#abcdef' }, shadows: { sm: 'none' } },
    };
    const before = structuredClone(overrides);
    const defaults = structuredClone(defaultTheme);
    const result = createTheme(overrides);
    expect(result.radius.md).toBe('12px');
    expect(result.radius.sm).toBe(defaultTheme.radius.sm);
    expect(result.typography.roles.body.lineHeight).toBe(1.7);
    expect(result.typography.roles.body.fontSize).toBe(
      defaultTheme.typography.roles.body.fontSize,
    );
    expect(result.light.colors.primary).toBe('#123456');
    expect(result.dark.colors.primary).toBe('#abcdef');
    expect(result.light.colors.success.text).toBe('#234567');
    expect(result.light.colors.success.background).toBe(
      defaultTheme.light.colors.success.background,
    );
    expect(result.dark.shadows.sm).toBe('none');
    expect(defaultTheme).toEqual(defaults);
    expect(overrides).toEqual(before);
  });

  it.each(['light', 'dark'] as const)(
    'keeps %s overrides isolated from the other mode',
    (mode) => {
      const other = mode === 'light' ? 'dark' : 'light';
      const result = createTheme({
        [mode]: { colors: { primary: '#123456' } },
      });
      expect(result[mode].colors.primary).toBe('#123456');
      expect(result[other]).toEqual(defaultTheme[other]);
    },
  );

  it('retains defaults for undefined values and ignores unknown or dangerous keys', () => {
    const overrides: ThemeOverrides = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"light":{"colors":{"primary":"#123456","unknown":"bad","__proto__":{"polluted":true}}}}',
    );
    const result = createTheme(overrides);
    expect(Object.hasOwn(result, '__proto__')).toBe(false);
    expect(Object.hasOwn(result, 'constructor')).toBe(false);
    expect(Object.hasOwn(result.light.colors, 'unknown')).toBe(false);
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(
      createTheme({
        light: { colors: { primary: undefined } },
        radius: undefined,
      }),
    ).toEqual(defaultTheme);
  });

  it('does not retain shared references between independent themes or overrides', () => {
    const override = { typography: { roles: { body: { fontSize: '2rem' } } } };
    const first = createTheme(override);
    const second = createTheme();
    override.typography.roles.body.fontSize = '3rem';
    expect(first.typography.roles.body.fontSize).toBe('2rem');
    expect(second.typography.roles.body.fontSize).toBe(
      defaultTheme.typography.roles.body.fontSize,
    );
    expect(first.light.colors.success).not.toBe(second.light.colors.success);
  });
});
