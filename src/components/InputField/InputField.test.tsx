import { createRef, useState } from 'react';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InputField, UIProvider, createTheme, defaultTheme } from '../../index';
import type { InputFieldType } from '../../index';

function renderField(children: ReactNode) {
  return render(
    <UIProvider mode="light" globalStyles={false}>
      {children}
    </UIProvider>,
  );
}

describe('InputField', () => {
  it('renders the default native input with no optional scaffolding', () => {
    renderField(
      <InputField aria-label="Nombre" placeholder="Ingresar nombre" />,
    );
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('placeholder', 'Ingresar nombre');
    expect(input).toBeEnabled();
    expect(input).not.toBeRequired();
    expect(input).not.toHaveAttribute('readonly');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('role');
    expect(input.parentElement?.childElementCount).toBe(1);
    expect(
      input.parentElement?.parentElement?.querySelector('label, p'),
    ).toBeNull();
    expect(input.parentElement?.parentElement).toHaveStyle({
      inlineSize: '100%',
    });
  });

  it.each([
    'text',
    'email',
    'password',
    'number',
    'tel',
    'url',
    'search',
  ] satisfies InputFieldType[])(
    'delegates the %s type to the native input',
    (type) => {
      renderField(<InputField label="Dato" type={type} />);
      expect(screen.getByLabelText('Dato')).toHaveAttribute('type', type);
    },
  );

  it('associates a provided id and focuses through the visible required label', async () => {
    const user = userEvent.setup();
    renderField(<InputField id="name" label="Nombre" required />);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input).toHaveAttribute('id', 'name');
    expect(input).toBeRequired();
    const label = screen.getByText('Nombre');
    expect(label).toHaveAttribute('for', 'name');
    expect(label.querySelector('[aria-hidden="true"]')).toHaveTextContent('*');
    await user.click(label);
    expect(input).toHaveFocus();
  });

  it('generates unique and stable ids and supporting-text associations', () => {
    const { rerender } = renderField(
      <>
        <InputField label="Uno" helperText="Ayuda" />
        <InputField label="Dos" />
      </>,
    );
    const id = screen.getByLabelText('Uno').id;
    expect(id).not.toBe(screen.getByLabelText('Dos').id);
    const descriptionId = screen
      .getByLabelText('Uno')
      .getAttribute('aria-describedby');
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <InputField label="Actualizado" helperText="Otra ayuda" />
        <InputField label="Dos" />
      </UIProvider>,
    );
    expect(screen.getByLabelText('Actualizado').id).toBe(id);
    expect(screen.getByLabelText('Actualizado')).toHaveAttribute(
      'aria-describedby',
      descriptionId,
    );
    expect(screen.getByLabelText('Actualizado')).toHaveAccessibleDescription(
      'Otra ayuda',
    );
  });

  it('accepts aria-labelledby without a visible label', () => {
    renderField(
      <>
        <span id="external-label">Búsqueda</span>
        <InputField aria-labelledby="external-label" />
      </>,
    );
    expect(
      screen.getByRole('textbox', { name: 'Búsqueda' }),
    ).toHaveAccessibleName('Búsqueda');
  });

  it('preserves native attributes and applies className/style to the input', () => {
    renderField(
      <InputField
        label="Dato"
        id="data"
        name="data"
        placeholder="Ejemplo"
        title="Detalle"
        className="consumer"
        style={{ textAlign: 'right' }}
        autoComplete="email"
        inputMode="email"
        minLength={2}
        maxLength={20}
        pattern=".+"
        form="external-form"
        data-context="example"
        tabIndex={2}
      />,
    );
    const input = screen.getByLabelText('Dato');
    for (const [attribute, value] of Object.entries({
      name: 'data',
      placeholder: 'Ejemplo',
      title: 'Detalle',
      autocomplete: 'email',
      inputmode: 'email',
      minlength: '2',
      maxlength: '20',
      pattern: '.+',
      form: 'external-form',
      'data-context': 'example',
      tabindex: '2',
    }))
      expect(input).toHaveAttribute(attribute, value);
    expect(input).toHaveClass('consumer');
    expect(input).toHaveStyle({ textAlign: 'right' });
    expect(input.parentElement).not.toHaveClass('consumer');
  });

  it('supports native numeric constraints without custom validation', () => {
    renderField(
      <InputField
        label="Cantidad"
        type="number"
        min={1}
        max={10}
        step={2}
        defaultValue={3}
      />,
    );
    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '1');
    expect(input).toHaveAttribute('max', '10');
    expect(input).toHaveAttribute('step', '2');
    expect(input).toHaveValue(3);
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('preserves change, focus, blur and keyboard events and unmodified uncontrolled values', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const focus = vi.fn();
    const blur = vi.fn();
    const key = vi.fn();
    renderField(
      <>
        <InputField
          label="Nombre"
          defaultValue="Inicial"
          onChange={change}
          onFocus={focus}
          onBlur={blur}
          onKeyDown={key}
        />
        <button>Otra acción</button>
      </>,
    );
    const input = screen.getByLabelText('Nombre');
    await user.clear(input);
    await user.type(input, '  MiXeD ñ  ');
    await user.tab();
    expect(input).toHaveValue('  MiXeD ñ  ');
    expect(change).toHaveBeenCalled();
    expect(change.mock.lastCall?.[0].target).toBe(input);
    expect(focus).toHaveBeenCalledOnce();
    expect(blur).toHaveBeenCalledOnce();
    expect(key).toHaveBeenCalled();
  });

  it('supports controlled editing and external value updates without a mirrored state', async () => {
    const user = userEvent.setup();
    function Example() {
      const [value, setValue] = useState('');
      return (
        <>
          <InputField
            label="Nombre"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <button onClick={() => setValue('Externo')}>Reemplazar</button>
          <output>{value}</output>
        </>
      );
    }
    renderField(<Example />);
    await user.type(screen.getByLabelText('Nombre'), 'Editable');
    expect(screen.getByRole('status')).toHaveTextContent('Editable');
    await user.click(screen.getByRole('button', { name: 'Reemplazar' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('Externo');
  });

  it('does not intercept composition or transform text', () => {
    const composition = vi.fn();
    const change = vi.fn();
    renderField(
      <InputField
        label="Texto"
        onCompositionStart={composition}
        onCompositionEnd={composition}
        onChange={change}
      />,
    );
    const input = screen.getByLabelText('Texto');
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '日本語' } });
    fireEvent.compositionEnd(input, { data: '日本語' });
    expect(composition).toHaveBeenCalledTimes(2);
    expect(change).toHaveBeenCalledOnce();
    expect(input).toHaveValue('日本語');
  });

  it.each([
    { error: true },
    { errorMessage: 'Dato inválido' },
    { 'aria-invalid': true },
    { 'aria-invalid': 'true' },
    { 'aria-invalid': 'grammar' },
    { 'aria-invalid': 'spelling' },
  ] as const)('exposes invalid state consistently for %o', (props) => {
    renderField(<InputField label="Dato" {...props} />);
    const input = screen.getByLabelText('Dato');
    expect(input).toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-invalid', 'false');
    expect(input.parentElement).toHaveStyle({
      borderColor: defaultTheme.light.colors.error.border,
    });
    expect(input.parentElement?.querySelector('svg')).not.toBeNull();
  });

  it('keeps grammar/spelling tokens and prevents false from contradicting a visible error', () => {
    const { rerender } = renderField(
      <InputField
        label="Dato"
        errorMessage="Inválido"
        aria-invalid="grammar"
      />,
    );
    expect(screen.getByLabelText('Dato')).toHaveAttribute(
      'aria-invalid',
      'grammar',
    );
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <InputField label="Dato" error aria-invalid={false} />
      </UIProvider>,
    );
    expect(screen.getByLabelText('Dato')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <InputField label="Dato" aria-invalid="false" errorMessage="   " />
      </UIProvider>,
    );
    expect(screen.getByLabelText('Dato')).toHaveAttribute(
      'aria-invalid',
      'false',
    );
  });

  it('prioritizes nonempty errorMessage and merges external descriptions without duplicates', () => {
    renderField(
      <>
        <span id="external">Descripción externa</span>
        <InputField
          label="Dato"
          aria-describedby=" external  external "
          helperText="Ayuda"
          errorMessage="Error externo"
        />
      </>,
    );
    const input = screen.getByLabelText('Dato');
    expect(input).toHaveAccessibleDescription(
      'Descripción externa Error externo',
    );
    expect(input.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
    expect(screen.queryByText('Ayuda')).not.toBeInTheDocument();
    expect(screen.getByText('Error externo')).not.toHaveAttribute('role');
    expect(screen.getByText('Error externo')).not.toHaveAttribute('aria-live');
  });

  it('retains helperText for an error without a message and removes obsolete associations', () => {
    const { rerender } = renderField(
      <InputField label="Dato" error helperText="Ayuda" />,
    );
    const input = screen.getByLabelText('Dato');
    expect(input).toHaveAccessibleDescription('Ayuda');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    rerender(
      <UIProvider mode="light" globalStyles={false}>
        <InputField label="Dato" aria-describedby="external" />
      </UIProvider>,
    );
    expect(input).toHaveAttribute('aria-describedby', 'external');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText('Ayuda')).not.toBeInTheDocument();
  });

  it('does not render whitespace-only messages or validate native invalid values automatically', () => {
    renderField(
      <InputField
        label="Correo"
        type="email"
        helperText=" "
        errorMessage=" "
        defaultValue="no-email"
        required
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Correo' })).not.toHaveAttribute(
      'aria-invalid',
    );
    expect(screen.getByRole('textbox', { name: 'Correo' })).not.toHaveAttribute(
      'aria-describedby',
    );
  });

  it('disabled prevents editing/focus and dominates the visual error state', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderField(
      <>
        <InputField
          label="Bloqueado"
          defaultValue="Original"
          disabled
          errorMessage="Error"
          onChange={change}
        />
        <InputField label="Editable" />
      </>,
    );
    const input = screen.getByLabelText('Bloqueado');
    await user.click(input);
    await user.type(input, 'Cambio');
    await user.tab();
    expect(input).toBeDisabled();
    expect(input).not.toHaveFocus();
    expect(input).toHaveValue('Original');
    expect(change).not.toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.parentElement).toHaveStyle({
      borderColor: defaultTheme.light.colors.borderDisabled,
      backgroundColor: defaultTheme.light.colors.disabledBackground,
    });
  });

  it('readOnly remains focusable and selectable without accepting edits', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderField(
      <InputField
        label="Referencia"
        readOnly
        defaultValue="ABC-123"
        onChange={change}
      />,
    );
    const input = screen.getByLabelText('Referencia');
    await user.tab();
    expect(input).toHaveFocus();
    expect(input).toBeEnabled();
    expect(input).toHaveAttribute('readonly');
    await user.keyboard('Cambio');
    expect(input).toHaveValue('ABC-123');
    expect(change).not.toHaveBeenCalled();
    expect(input.parentElement).toHaveStyle({ borderStyle: 'dashed' });
  });

  it.each(['start', 'end', 'both'] as const)(
    'renders %s inert decorative icons without changing the accessible name',
    (position) => {
      renderField(
        <InputField
          label="Nombre"
          startIcon={
            position !== 'end' ? (
              <svg data-testid="start">
                <title>Inicio</title>
              </svg>
            ) : undefined
          }
          endIcon={
            position !== 'start' ? (
              <svg data-testid="end">
                <title>Fin</title>
              </svg>
            ) : undefined
          }
        />,
      );
      expect(
        screen.getByRole('textbox', { name: 'Nombre' }),
      ).toHaveAccessibleName('Nombre');
      for (const icon of screen.queryAllByTestId(/start|end/)) {
        expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
        expect(icon.parentElement).toHaveAttribute('inert');
      }
    },
  );

  it('forwards object refs and registration-shaped callbacks to the native input', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const callback = vi.fn();
    const change = vi.fn();
    const blur = vi.fn();
    const registration = {
      name: 'registered',
      ref: (node: HTMLInputElement | null) => {
        callback(node);
      },
      onChange: change,
      onBlur: blur,
    };
    const { unmount } = renderField(
      <>
        <InputField label="Objeto" ref={ref} />
        <InputField label="Registro" {...registration} />
      </>,
    );
    expect(ref.current).toBe(screen.getByLabelText('Objeto'));
    expect(callback).toHaveBeenCalledWith(screen.getByLabelText('Registro'));
    await user.type(screen.getByLabelText('Registro'), 'Dato');
    await user.tab();
    expect(change).toHaveBeenCalled();
    expect(blur).toHaveBeenCalledOnce();
    expect(screen.getByLabelText('Registro')).toHaveAttribute(
      'name',
      'registered',
    );
    unmount();
    expect(ref.current).toBeNull();
    expect(callback.mock.lastCall?.[0]).toBeNull();
  });

  it('retains required validation, reset and native FormData membership', async () => {
    const user = userEvent.setup();
    renderField(
      <form aria-label="Ejemplo">
        <InputField label="Nombre" name="name" required defaultValue="" />
        <InputField
          label="Sólo lectura"
          name="reference"
          readOnly
          defaultValue="REF"
        />
        <InputField
          label="Deshabilitado"
          name="disabled"
          disabled
          defaultValue="hidden"
        />
        <button type="reset">Restablecer</button>
      </form>,
    );
    const form = screen.getByRole('form');
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input).toBeInvalid(); // Native required validation, not a library-generated error.
    expect(input).not.toHaveAttribute('aria-invalid');
    await user.type(input, 'Dato');
    expect(input).toBeValid();
    const values = new FormData(
      form instanceof HTMLFormElement ? form : undefined,
    );
    expect(values.get('name')).toBe('Dato');
    expect(values.get('reference')).toBe('REF');
    expect(values.has('disabled')).toBe(false);
    await user.click(screen.getByRole('button'));
    expect(input).toHaveValue('');
  });

  it('supports autofocus and keeps styling props off the native DOM', () => {
    renderField(
      <InputField
        label="Dato"
        autoFocus
        variant="filled"
        size="lg"
        fullWidth={false}
        helperText="Ayuda"
        error
        startIcon="+"
        endIcon="→"
      />,
    );
    const input = screen.getByLabelText('Dato');
    expect(input).toHaveFocus();
    for (const attr of [
      'label',
      'helpertext',
      'errormessage',
      'error',
      'variant',
      'size',
      'fullwidth',
      'starticon',
      'endicon',
      '$variant',
      '$size',
      '$haserror',
      '$disabled',
      '$readonly',
    ])
      expect(input).not.toHaveAttribute(attr);
    expect(input.parentElement?.parentElement).toHaveStyle({
      inlineSize: 'fit-content',
    });
  });

  it('always renders an input even if untyped callers pass as', () => {
    renderField(<InputField label="Dato" {...{ as: 'textarea' }} />);
    expect(screen.getByLabelText('Dato').tagName).toBe('INPUT');
  });
});

describe.each(['light', 'dark'] as const)(
  'InputField theming in %s',
  (mode) => {
    it.each(['outline', 'filled'] as const)(
      'uses active semantic tokens for %s and follows a replacement theme',
      (variant) => {
        const { rerender } = render(
          <UIProvider mode={mode} globalStyles={false}>
            <InputField label="Dato" variant={variant} />
          </UIProvider>,
        );
        const input = screen.getByLabelText('Dato');
        expect(input.parentElement).toHaveStyle({
          backgroundColor:
            defaultTheme[mode].colors[
              variant === 'filled' ? 'surfaceMuted' : 'surface'
            ],
          color: defaultTheme[mode].colors.textPrimary,
        });
        const theme = createTheme({
          radius: { md: '12px' },
          typography: { fontFamily: 'Georgia, serif' },
          [mode]: {
            colors: {
              surface: '#eeeeee',
              surfaceMuted: '#dddddd',
              border: '#123456',
            },
          },
        });
        rerender(
          <UIProvider theme={theme} mode={mode} globalStyles={false}>
            <InputField label="Dato" variant={variant} />
          </UIProvider>,
        );
        expect(input.parentElement).toHaveStyle({
          backgroundColor: variant === 'filled' ? '#dddddd' : '#eeeeee',
          borderColor: '#123456',
          borderRadius: '12px',
        });
        expect(input.parentElement?.parentElement).toHaveStyle({
          fontFamily: 'Georgia, serif',
        });
      },
    );
  },
);
