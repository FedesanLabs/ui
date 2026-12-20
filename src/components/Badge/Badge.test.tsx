import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge, UIProvider, createTheme, defaultTheme } from '../../index';
import type {
  BadgeColor,
  BadgeSize,
  BadgeVariant,
  ResolvedColorMode,
} from '../../index';

function renderBadge(node: React.ReactNode) {
  return render(<UIProvider globalStyles={false}>{node}</UIProvider>);
}

describe('Badge', () => {
  it('renders a non-interactive span with its content and defaults', () => {
    renderBadge(<Badge data-context="state">Ready</Badge>);
    const badge = screen.getByText('Ready');
    expect(badge).toBeInstanceOf(HTMLSpanElement);
    expect(badge).toHaveAttribute('data-context', 'state');
    expect(badge).not.toHaveAttribute('role');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(badge).not.toHaveAttribute('aria-live');
  });

  it('forwards native attributes, ARIA attributes, styles and ref', () => {
    const ref = createRef<HTMLSpanElement>();
    renderBadge(
      <Badge
        ref={ref}
        id="availability"
        className="custom"
        style={{ marginInlineStart: '1rem' }}
        title="Current availability"
        aria-label="Available"
        data-state="available"
      >
        Available
      </Badge>,
    );
    const badge = screen.getByLabelText('Available');
    expect(ref.current).toBe(badge);
    expect(badge).toHaveAttribute('id', 'availability');
    expect(badge).toHaveAttribute('title', 'Current availability');
    expect(badge).toHaveAttribute('data-state', 'available');
    expect(badge).toHaveClass('custom');
    expect(badge).toHaveStyle({ marginInlineStart: '1rem' });
  });

  it('renders React and numeric content without transforming it', () => {
    renderBadge(
      <Badge>
        <strong>12</strong>
      </Badge>,
    );
    expect(screen.getByText('12').tagName).toBe('STRONG');
  });

  it('renders decorative icon slots and gives startIcon precedence over dot', () => {
    const { rerender } = renderBadge(
      <Badge
        dot
        startIcon={
          <svg data-testid="start">
            <title>Ignored</title>
          </svg>
        }
        endIcon={<svg data-testid="end" />}
      >
        Active
      </Badge>,
    );
    expect(screen.getByTestId('start').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByTestId('end').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(
      screen.getByText('Active').querySelectorAll('[aria-hidden="true"]'),
    ).toHaveLength(2);
    rerender(
      <UIProvider globalStyles={false}>
        <Badge dot>Active</Badge>
      </UIProvider>,
    );
    expect(
      screen.getByText('Active').querySelector('[aria-hidden="true"]'),
    ).toBeInTheDocument();
  });

  it('does not leak visual props to the DOM', () => {
    renderBadge(
      <Badge
        color="success"
        variant="solid"
        size="lg"
        dot
        startIcon="+"
        endIcon="-"
      >
        Ready
      </Badge>,
    );
    const badge = screen.getByText('Ready');
    for (const name of [
      'color',
      'variant',
      'size',
      'dot',
      'starticon',
      'endicon',
      '$color',
      '$variant',
      '$size',
    ])
      expect(badge).not.toHaveAttribute(name);
  });
});

describe.each(['light', 'dark'] satisfies ResolvedColorMode[])(
  'Badge theming in %s',
  (mode) => {
    it.each([
      'neutral',
      'primary',
      'secondary',
      'success',
      'warning',
      'error',
      'info',
    ] satisfies BadgeColor[])('%s supports every variant', (color) => {
      const colors = defaultTheme[mode].colors;
      const expected = {
        neutral: {
          soft: colors.surfaceMuted,
          solid: colors.textSecondary,
          outline: 'transparent',
        },
        primary: {
          soft: colors.surfaceMuted,
          solid: colors.primary,
          outline: 'transparent',
        },
        secondary: {
          soft: colors.surfaceMuted,
          solid: colors.secondary,
          outline: 'transparent',
        },
        success: {
          soft: colors.success.background,
          solid: colors.success.main,
          outline: 'transparent',
        },
        warning: {
          soft: colors.warning.background,
          solid: colors.warning.main,
          outline: 'transparent',
        },
        error: {
          soft: colors.error.background,
          solid: colors.error.main,
          outline: 'transparent',
        },
        info: {
          soft: colors.info.background,
          solid: colors.info.main,
          outline: 'transparent',
        },
      };
      (['soft', 'solid', 'outline'] satisfies BadgeVariant[]).forEach(
        (variant) => {
          const { unmount } = render(
            <UIProvider mode={mode} globalStyles={false}>
              <Badge color={color} variant={variant}>
                {variant}
              </Badge>
            </UIProvider>,
          );
          expect(screen.getByText(variant)).toHaveStyle({
            backgroundColor:
              expected[color][variant] === 'transparent'
                ? 'rgba(0, 0, 0, 0)'
                : expected[color][variant],
          });
          unmount();
        },
      );
    });

    it.each(['sm', 'md', 'lg'] satisfies BadgeSize[])(
      'uses %s sizing and custom radius',
      (size) => {
        const theme = createTheme({ radius: { full: '6px' } });
        render(
          <UIProvider mode={mode} theme={theme} globalStyles={false}>
            <Badge size={size}>Size</Badge>
          </UIProvider>,
        );
        expect(screen.getByText('Size')).toHaveStyle({ borderRadius: '6px' });
      },
    );
  },
);
