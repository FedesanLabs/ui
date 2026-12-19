import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { styled } from 'styled-components';
import { Button, InputField } from '../src';
import type { InputFieldSize, InputFieldType } from '../src';

const types: InputFieldType[] = [
  'text',
  'email',
  'password',
  'number',
  'tel',
  'url',
  'search',
];
const sizes: InputFieldSize[] = ['sm', 'md', 'lg'];
const Page = styled.main`
  max-inline-size: 64rem;
  margin-inline: auto;
  padding: ${({ theme }) => theme.spacing[6]};
  h1,
  h2 {
    font-family: ${({ theme }) => theme.typography.headingFontFamily};
  }
  p {
    max-inline-size: 65ch;
  }
`;
const Stack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing[6]};
  min-inline-size: 0;
`;
const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[4]};
  align-items: flex-end;
  min-inline-size: 0;
  & > div {
    flex: 1 1 12rem;
  }
`;
const Narrow = styled.div`
  inline-size: calc(${({ theme }) => theme.spacing[24]} * 2);
  max-inline-size: 100%;
`;
const LargeType = styled.div`
  & input,
  & label,
  & p {
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
  }
`;

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 6 6" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function ControlledExample() {
  const [value, setValue] = useState('');
  return (
    <Stack>
      <InputField
        label="Nombre controlado"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <output aria-label="Valor actual">{value || 'Vacío'}</output>
      <Button variant="secondary" onClick={() => setValue('Valor externo')}>
        Actualizar externamente
      </Button>
    </Stack>
  );
}
function UncontrolledExample() {
  const [value, setValue] = useState('Sin leer');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setValue(String(new FormData(event.currentTarget).get('name')));
      }}
    >
      <Stack>
        <InputField
          label="Nombre no controlado"
          name="name"
          defaultValue="Ejemplo"
        />
        <Row>
          <Button type="submit">Leer valor</Button>
          <Button type="reset" variant="outline">
            Restablecer
          </Button>
        </Row>
        <output aria-label="Valor leído">{value}</output>
      </Stack>
    </form>
  );
}

function FormExampleDemo() {
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'email' | 'password', string>>
  >({});
  const [status, setStatus] = useState('');
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const next: typeof errors = {};
        const messages = {
          name: 'Ingresá un nombre.',
          email: 'Ingresá un correo electrónico válido.',
          password: 'Ingresá al menos 6 caracteres.',
        };
        for (const key of ['name', 'email', 'password'] as const) {
          const control = form.elements.namedItem(key);
          if (control instanceof HTMLInputElement && !control.validity.valid)
            next[key] = messages[key];
        }
        setErrors(next);
        if (Object.keys(next).length) {
          setStatus('Revisá los campos indicados.');
          form.querySelector<HTMLInputElement>(':invalid')?.focus();
        } else setStatus('Formulario enviado.');
      }}
      onReset={() => {
        setErrors({});
        setStatus('Formulario restablecido.');
      }}
    >
      <Stack>
        <InputField
          label="Nombre"
          name="name"
          required
          autoComplete="name"
          errorMessage={errors.name}
        />
        <InputField
          label="Correo electrónico"
          name="email"
          type="email"
          required
          autoComplete="email"
          errorMessage={errors.email}
        />
        <InputField
          label="Contraseña"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          helperText="Al menos 6 caracteres, sólo para esta demostración."
          errorMessage={errors.password}
        />
        <Row>
          <Button type="submit">Enviar formulario</Button>
          <Button type="reset" variant="outline">
            Restablecer formulario
          </Button>
        </Row>
        <p role="status">{status}</p>
      </Stack>
    </form>
  );
}

const meta = {
  title: 'Components/InputField',
  component: InputField,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Page>
        <Story />
      </Page>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Campo completo con input nativo, etiqueta y texto de soporte. Requiere UIProvider. type=text, variant=outline, size=md y fullWidth=true por defecto. className/style y los atributos nativos se aplican al input; la ref apunta a HTMLInputElement. No copia ni transforma value y no valida automáticamente. error, errorMessage no vacío o aria-invalid positivo activan el error. Un aria-invalid grammar/spelling se conserva; false no puede contradecir un error explícito. errorMessage reemplaza helperText; si no hay mensaje se conserva la ayuda. aria-describedby externo se combina sin duplicados. Los mensajes no son regiones live por defecto: para validación dinámica, la aplicación debe elegir cuándo comunicar errores y usar un resumen o una región live si corresponde, evitando duplicar anuncios. Disabled domina fondo/borde/texto del control; error prevalece sobre readOnly; el foco usa un contorno independiente incluso con error o readOnly. Un borde discontinuo distingue readOnly; un símbolo decorativo distingue error sin depender sólo del color. Sin label se requiere aria-label o aria-labelledby. El asterisco es visual; required nativo aporta la semántica. Los iconos son decorativos e inertes, sin adornos interactivos. Todos los tamaños respetan sizing.touchTarget y el mismo ritmo vertical de Button. Personalizá los tokens existentes desde createTheme y verificá contraste, incluido el placeholder. No se agregaron component tokens ni dependencias de validación.',
      },
    },
  },
  args: {
    label: 'Nombre',
    placeholder: 'Ingresá un nombre',
    type: 'text',
    variant: 'outline',
    size: 'md',
    fullWidth: true,
    required: false,
    disabled: false,
    readOnly: false,
    error: false,
    onChange: fn(),
    onBlur: fn(),
    onFocus: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helperText: { control: 'text' },
    errorMessage: { control: 'text' },
    type: {
      control: 'select',
      options: types,
      table: { defaultValue: { summary: 'text' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['outline', 'filled'],
      table: { defaultValue: { summary: 'outline' } },
    },
    size: {
      control: 'inline-radio',
      options: sizes,
      table: { defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      table: { defaultValue: { summary: 'true' } },
    },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    error: { control: 'boolean' },
    startIcon: { control: false },
    endIcon: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    ref: { control: false },
    onChange: { control: false },
    onBlur: { control: false },
    onFocus: { control: false },
  },
} satisfies Meta<typeof InputField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Variants: Story = {
  render: () => (
    <>
      <h1>Variantes</h1>
      <Stack>
        <InputField
          label="Outline"
          variant="outline"
          placeholder="Superficie de entrada"
        />
        <InputField
          label="Filled"
          variant="filled"
          placeholder="Superficie diferenciada"
        />
      </Stack>
    </>
  ),
};
export const Sizes: Story = {
  render: () => (
    <>
      <h1>Tamaños y alineación</h1>
      <Stack>
        {sizes.map((size) => (
          <Row key={size}>
            <InputField
              label={`Tamaño ${size}`}
              size={size}
              placeholder={size}
              startIcon={<SearchIcon />}
            />
            <Button size={size}>Acción {size}</Button>
          </Row>
        ))}
      </Stack>
    </>
  ),
};
export const Types: Story = {
  render: () => (
    <>
      <h1>Tipos nativos</h1>
      <Stack>
        {types.map((type) => (
          <InputField
            key={type}
            label={type}
            type={type}
            placeholder={type === 'number' ? '0' : `Tipo ${type}`}
            autoComplete={type === 'password' ? 'new-password' : 'off'}
          />
        ))}
      </Stack>
    </>
  ),
};
export const WithLabel: Story = {
  render: () => (
    <>
      <h1>Etiquetas</h1>
      <Stack>
        <InputField label="Nombre visible" />
        <InputField
          aria-label="Nombre accesible sin etiqueta visible"
          placeholder="El placeholder no reemplaza una etiqueta"
        />
      </Stack>
    </>
  ),
};
export const WithHelperText: Story = {
  args: {
    helperText:
      'La aplicación proporciona instrucciones útiles antes de editar.',
  },
};
export const Required: Story = {
  args: {
    label: 'Correo obligatorio',
    type: 'email',
    required: true,
    helperText:
      'El asterisco es decorativo; required conserva la validación HTML nativa.',
  },
};
export const Error: Story = {
  render: () => (
    <>
      <h1>Estados de error</h1>
      <Stack>
        <InputField
          label="Con mensaje"
          errorMessage="Revisá el valor ingresado."
          helperText="Esta ayuda queda reemplazada."
        />
        <InputField
          label="Sin mensaje"
          error
          aria-describedby="external-error"
        />
        <p id="external-error">
          El consumidor comunica este error fuera del campo.
        </p>
        <InputField
          label="Con ayuda"
          error
          helperText="La ayuda permanece si no hay errorMessage."
        />
        <InputField
          label="Enfocá para revisar"
          errorMessage="El borde de error se conserva con el contorno de foco."
        />
        <InputField
          label="Error y disabled"
          errorMessage="El mensaje permanece, disabled domina el control."
          disabled
          defaultValue="No editable"
        />
        <InputField
          label="Error y readOnly"
          errorMessage="Se puede seleccionar el contenido."
          readOnly
          defaultValue="Referencia"
        />
      </Stack>
    </>
  ),
};
export const Disabled: Story = {
  render: () => (
    <>
      <h1>Disabled</h1>
      <Stack>
        <InputField
          label="Outline deshabilitado"
          disabled
          defaultValue="No disponible"
        />
        <InputField
          label="Filled deshabilitado"
          variant="filled"
          disabled
          placeholder="No disponible"
        />
      </Stack>
    </>
  ),
};
export const ReadOnly: Story = {
  render: () => (
    <>
      <h1>Sólo lectura</h1>
      <p>
        El borde discontinuo distingue readOnly. Conserva foco, selección y
        pertenencia al formulario.
      </p>
      <Stack>
        <InputField
          label="Referencia"
          readOnly
          defaultValue="REF-001"
          endIcon={<LockIcon />}
        />
        <InputField
          label="Filled sólo lectura"
          variant="filled"
          readOnly
          defaultValue="Texto seleccionable"
        />
      </Stack>
    </>
  ),
};
export const WithIcons: Story = {
  render: () => (
    <>
      <h1>Iconos decorativos</h1>
      <Stack>
        <InputField label="Icono inicial" startIcon={<SearchIcon />} />
        <InputField label="Icono final" endIcon={<LockIcon />} />
        <InputField
          label="Ambos iconos"
          startIcon={<SearchIcon />}
          endIcon={<LockIcon />}
        />
      </Stack>
    </>
  ),
};
export const Controlled: Story = {
  render: () => (
    <>
      <h1>Valor controlado</h1>
      <ControlledExample />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('textbox'), 'Editable');
    await expect(canvas.getByRole('status')).toHaveTextContent('Editable');
    await userEvent.click(canvas.getByRole('button'));
    await expect(canvas.getByRole('textbox')).toHaveValue('Valor externo');
  },
};
export const Uncontrolled: Story = {
  render: () => (
    <>
      <h1>Valor no controlado</h1>
      <UncontrolledExample />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.type(canvas.getByRole('textbox'), 'Dato nuevo');
    await userEvent.click(canvas.getByRole('button', { name: 'Leer valor' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Dato nuevo');
    await userEvent.click(canvas.getByRole('button', { name: 'Restablecer' }));
    await expect(canvas.getByRole('textbox')).toHaveValue('Ejemplo');
  },
};
export const FullWidth: Story = {
  render: () => (
    <>
      <h1>Layouts y ancho</h1>
      <Stack>
        <InputField
          label="Ancho completo"
          helperText="Etiqueta, input y soporte ocupan el mismo ancho."
        />
        <InputField label="Ancho intrínseco" fullWidth={false} />
        <Narrow>
          <InputField
            label="Contenedor estrecho"
            helperText="La ayuda se ajusta al espacio disponible."
          />
        </Narrow>
        <Row>
          <InputField label="Dentro de flex" />
          <Button>Confirmar</Button>
        </Row>
        <Stack>
          <InputField label="Dentro de grid" variant="filled" />
        </Stack>
      </Stack>
    </>
  ),
};
export const FormExample: Story = {
  render: () => (
    <>
      <h1>Formulario de demostración</h1>
      <p>
        Validación externa sólo al enviar, a partir de las restricciones HTML.
        No envía datos ni autentica usuarios.
      </p>
      <FormExampleDemo />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enviar formulario' }),
    );
    await expect(
      canvas.getByRole('textbox', { name: 'Nombre' }),
    ).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(
      canvas.getByRole('textbox', { name: 'Nombre' }),
      'Ejemplo',
    );
    await userEvent.type(
      canvas.getByRole('textbox', { name: 'Correo electrónico' }),
      'example@example.com',
    );
    await userEvent.type(canvas.getByLabelText(/Contraseña/), 'example123');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enviar formulario' }),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Formulario enviado.',
    );
  },
};
export const LongContent: Story = {
  render: () => (
    <>
      <h1>Contenido largo</h1>
      <Stack>
        <Narrow>
          <InputField
            label="Una etiqueta extensa que ocupa múltiples líneas sin recortarse"
            helperText="Instrucciones extensas que conservan su legibilidad y permiten ajustar palabras al ancho disponible."
            startIcon={<SearchIcon />}
            endIcon={<LockIcon />}
          />
        </Narrow>
        <Narrow>
          <InputField
            label="Un campo con error extenso"
            errorMessage="La aplicación explica el problema con detalle y permite al usuario corregir el valor ingresado sin truncar este mensaje."
          />
        </Narrow>
        <LargeType>
          <InputField
            label="Tipografía ampliada"
            helperText="El contenedor crece según el interlineado y los tokens del theme. Probá también Editorial desde la toolbar."
            defaultValue="Contenido legible"
          />
        </LargeType>
      </Stack>
    </>
  ),
};
export const Accessibility: Story = {
  render: () => (
    <>
      <h1>Accesibilidad</h1>
      <p>
        Recorré con Tab, activá la etiqueta y seleccioná texto del campo
        readOnly. Disabled se excluye del recorrido. Los errores no se anuncian
        mediante múltiples regiones live.
      </p>
      <Stack>
        <InputField
          label="Campo editable"
          required
          helperText="Ingresá un valor."
        />
        <InputField label="Campo deshabilitado" disabled />
        <InputField
          label="Campo sólo lectura"
          readOnly
          defaultValue="Texto seleccionable"
        />
        <InputField label="Campo inválido" errorMessage="Revisá este campo." />
        <InputField
          aria-label="Búsqueda accesible"
          type="search"
          startIcon={<SearchIcon />}
        />
      </Stack>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Campo editable'));
    await expect(
      canvas.getByRole('textbox', { name: 'Campo editable' }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('textbox', { name: 'Campo sólo lectura' }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('textbox', { name: 'Campo inválido' }),
    ).toHaveFocus();
  },
};
