import { describe, expect, it } from 'vitest';
import { defaultTheme } from '../src';

function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe.each(['light', 'dark'] as const)(
  '%s default WCAG AA pairs',
  (mode) => {
    const { colors: c } = defaultTheme[mode];
    const surfaces = [
      'background',
      'surface',
      'surfaceElevated',
      'surfaceMuted',
    ] as const;
    it.each(surfaces)('normal text >= 4.5:1 on %s', (surface) => {
      for (const text of [
        'textPrimary',
        'textSecondary',
        'textMuted',
      ] as const) {
        expect(
          contrast(c[text], c[surface]),
          `${text}/${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });
    it('action text >= 4.5:1 for default, hover and active', () => {
      for (const bg of ['primary', 'primaryHover', 'primaryActive'] as const)
        expect(contrast(c.onPrimary, c[bg]), bg).toBeGreaterThanOrEqual(4.5);
      for (const bg of [
        'secondary',
        'secondaryHover',
        'secondaryActive',
      ] as const)
        expect(contrast(c.onSecondary, c[bg]), bg).toBeGreaterThanOrEqual(4.5);
    });
    it('feedback text >= 4.5:1, main and border >= 3:1', () => {
      for (const key of ['success', 'warning', 'error', 'info'] as const) {
        expect(
          contrast(c[key].text, c[key].background),
          key,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(c[key].main, c[key].background),
          key,
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(c[key].border, c[key].background),
          key,
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(c[key].onMain, c[key].main),
          `${key} solid`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });
    it.each(surfaces)('focus and control borders >= 3:1 on %s', (surface) => {
      expect(contrast(c.focusRing, c[surface])).toBeGreaterThanOrEqual(3);
      expect(contrast(c.border, c[surface])).toBeGreaterThanOrEqual(3);
      expect(contrast(c.borderStrong, c[surface])).toBeGreaterThanOrEqual(3);
    });
  },
);
