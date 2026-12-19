import { createRef } from 'react';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, UIProvider, createTheme, defaultTheme } from '../../index';
import type { ButtonSize, ButtonVariant, ResolvedColorMode } from '../../index';

function renderButton(children: ReactNode) {
  return render(
    <UIProvider mode="light" globalStyles={false}>
      {children}
    </UIProvider>,
  );
}

describe('Button', () => {
  it('keeps the native element even when untyped callers pass a polymorphic prop', () => {
    renderButton(<Button {...{ as: 'a' }}>Acción</Button>);
    expect(screen.getByRole('button', { name: 'Acción' }).tagName).toBe(
      'BUTTON',
    );
  });
  it('renders a native action button with its accessible name and defaults', () => {
    renderButton(<Button>Guardar</Button>);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).not.toHaveAttribute('role');
  });

  it('forwards native attributes, ARIA, data attributes and focus events', async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    renderButton(
      <>
        <span id="help">Información adicional</span>
        <Button
          id="action"
          name="action"
          value="save"
          title="Detalle"
          className="custom"
          tabIndex={0}
          aria-describedby="help"
          data-context="example"
          onFocus={onFocus}
          onBlur={onBlur}
        >
          Guardar
        </Button>
        <Button>Siguiente</Button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Guardar' });
    for (const [name, value] of Object.entries({
      id: 'action',
      name: 'action',
      value: 'save',
      title: 'Detalle',
      tabindex: '0',
      'aria-describedby': 'help',
      'data-context': 'example',
    }))
      expect(button).toHaveAttribute(name, value);
    expect(button).toHaveClass('custom');
    expect(button).toHaveAccessibleDescription('Información adicional');
    await user.tab();
    expect(button).toHaveFocus();
    await user.tab();
    expect(onFocus).toHaveBeenCalledOnce();
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it('activates with pointer, Enter and Space using native behavior', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderButton(<Button onClick={onClick}>Guardar</Button>);
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it.each([
    { disabled: true },
    { loading: true },
    { disabled: false, loading: true },
    { disabled: true, loading: true },
  ])('blocks activation and keyboard focus with %o', async (props) => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderButton(
      <>
        <Button {...props} onClick={onClick}>
          Bloqueado
        </Button>
        <Button>Disponible</Button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Bloqueado' });
    expect(button).toBeDisabled();
    await user.click(button);
    await user.tab();
    await user.keyboard('{Enter} ');
    expect(onClick).not.toHaveBeenCalled();
    expect(button).not.toHaveFocus();
  });

  it('keeps the original label while busy and restores interaction after loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = renderButton(
      <Button loading onClick={onClick}>
        Guardar
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <Button onClick={onClick}>Guardar</Button>
      </UIProvider>,
    );
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute('aria-busy');
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('uses loadingText only while busy, without a built-in language', () => {
    const { rerender } = renderButton(
      <Button loading loadingText="Guardando…">
        Guardar
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled();
    expect(screen.queryByText('Guardar')).not.toBeInTheDocument();
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <Button loadingText="Guardando…">Guardar</Button>
      </UIProvider>,
    );
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
  });

  it('preserves an explicit accessible label and enforces busy while loading', () => {
    renderButton(
      <Button
        loading
        aria-busy={false}
        aria-label="Guardar documento"
        startIcon={
          <svg>
            <title>No es el nombre</title>
          </svg>
        }
      />,
    );
    const button = screen.getByRole('button', { name: 'Guardar documento' });
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it.each(['start', 'end', 'both'] as const)(
    'renders %s decorative icons without adding them to the accessible name',
    (position) => {
      const startIcon = (
        <svg data-testid="start">
          <title>Más</title>
        </svg>
      );
      const endIcon = (
        <svg data-testid="end">
          <title>Flecha</title>
        </svg>
      );
      renderButton(
        <Button
          startIcon={position !== 'end' ? startIcon : undefined}
          endIcon={position !== 'start' ? endIcon : undefined}
        >
          Crear
        </Button>,
      );
      expect(
        screen.getByRole('button', { name: 'Crear' }),
      ).toHaveAccessibleName('Crear');
      if (position !== 'end')
        expect(screen.getByTestId('start').parentElement).toHaveAttribute(
          'aria-hidden',
          'true',
        );
      if (position !== 'start')
        expect(screen.getByTestId('end').parentElement).toHaveAttribute(
          'aria-hidden',
          'true',
        );
    },
  );

  it('replaces the initial icon with a decorative indicator and keeps the final icon', () => {
    const { rerender } = renderButton(
      <Button
        loading
        startIcon={<svg data-testid="start" />}
        endIcon={<svg data-testid="end" />}
      >
        Crear
      </Button>,
    );
    expect(screen.queryByTestId('start')).not.toBeInTheDocument();
    expect(screen.getByTestId('end')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Crear' });
    expect(button.querySelector('[aria-hidden="true"]')).not.toBeNull();
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <Button startIcon={<svg data-testid="start" />}>Crear</Button>
      </UIProvider>,
    );
    expect(screen.getByTestId('start')).toBeInTheDocument();
  });

  it('does not submit by default, submits explicitly and supports native form reset', async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    renderButton(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input aria-label="Nombre" defaultValue="Inicial" />
        <Button>Normal</Button>
        <Button type="submit">Enviar</Button>
        <Button type="reset">Restablecer</Button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Normal' }));
    expect(submit).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(submit).toHaveBeenCalledOnce();
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'Editado');
    await user.click(screen.getByRole('button', { name: 'Restablecer' }));
    expect(screen.getByRole('textbox')).toHaveValue('Inicial');
  });

  it('forwards object and callback refs to HTMLButtonElement', () => {
    const ref = createRef<HTMLButtonElement>();
    const callback = vi.fn();
    const { unmount } = renderButton(
      <>
        <Button ref={ref}>Objeto</Button>
        <Button ref={callback}>Callback</Button>
      </>,
    );
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Objeto' }));
    expect(callback).toHaveBeenCalledWith(
      screen.getByRole('button', { name: 'Callback' }),
    );
    unmount();
    expect(ref.current).toBeNull();
    expect(callback.mock.lastCall?.[0]).toBeNull();
  });

  it('does not leak component or transient styling props into the DOM', () => {
    renderButton(
      <Button
        variant="outline"
        size="lg"
        fullWidth
        loading
        loadingText="Ocupado"
        startIcon="+"
        endIcon="→"
      >
        Acción
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Ocupado' });
    for (const attribute of [
      'variant',
      'size',
      'fullwidth',
      'loading',
      'loadingtext',
      'starticon',
      'endicon',
      '$variant',
      '$size',
      '$fullwidth',
      '$loading',
    ])
      expect(button).not.toHaveAttribute(attribute);
  });

  it.each(['sm', 'md', 'lg'] satisfies ButtonSize[])(
    'renders the %s size and fullWidth without a fixed height',
    (size) => {
      renderButton(
        <Button size={size} fullWidth>
          Contenido
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveStyle({ inlineSize: '100%' });
    },
  );
});

describe.each(['light', 'dark'] satisfies ResolvedColorMode[])(
  'Button theming in %s',
  (mode) => {
    it.each([
      'primary',
      'secondary',
      'outline',
      'ghost',
      'danger',
    ] satisfies ButtonVariant[])(
      'uses %s semantic foreground/background tokens',
      (variant) => {
        const c = defaultTheme[mode].colors;
        const colors = {
          primary: [c.onPrimary, c.primary],
          secondary: [c.onSecondary, c.secondary],
          outline: [c.textPrimary, 'transparent'],
          ghost: [c.textPrimary, 'transparent'],
          danger: [c.error.text, c.error.background],
        };
        render(
          <UIProvider mode={mode} globalStyles={false}>
            <Button variant={variant}>Acción</Button>
          </UIProvider>,
        );
        expect(screen.getByRole('button')).toHaveStyle({
          color: colors[variant][0],
          backgroundColor:
            colors[variant][1] === 'transparent'
              ? 'rgba(0, 0, 0, 0)'
              : colors[variant][1],
        });
      },
    );

    it('applies custom and dynamically replaced theme tokens', () => {
      const custom = createTheme({
        radius: { md: '12px' },
        typography: { fontFamily: 'Georgia, serif' },
        [mode]: { colors: { primary: '#123456', onPrimary: '#ffffff' } },
      });
      const { rerender } = render(
        <UIProvider mode={mode} globalStyles={false}>
          <Button>Acción</Button>
        </UIProvider>,
      );
      rerender(
        <UIProvider mode={mode} theme={custom} globalStyles={false}>
          <Button>Acción</Button>
        </UIProvider>,
      );
      expect(screen.getByRole('button')).toHaveStyle({
        backgroundColor: '#123456',
        color: '#ffffff',
        borderRadius: '12px',
        fontFamily: 'Georgia, serif',
      });
    });
  },
);
