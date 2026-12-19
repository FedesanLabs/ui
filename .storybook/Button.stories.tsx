import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { styled } from 'styled-components';
import { Button } from '../src';
import type { ButtonVariant } from '../src';

const variants: ButtonVariant[] = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'danger',
];
const Page = styled.main`
  max-inline-size: 72rem;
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
const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-block: ${({ theme }) => theme.spacing[4]};
`;
const Frame = styled.div<{ $narrow?: boolean }>`
  inline-size: ${({ theme, $narrow }) => ($narrow ? `calc(${theme.spacing[24]} * 2)` : '100%')};
  max-inline-size: 100%;
  margin-block: ${({ theme }) => theme.spacing[4]};
`;
const LargeText = styled.div`
  & button {
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  }
`;

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function FormExample() {
  const [message, setMessage] = useState('Sin enviar');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setMessage('Enviado');
      }}
      onReset={() => setMessage('Restablecido')}
    >
      <label>
        Nombre <input name="name" defaultValue="Ejemplo" />
      </label>
      <Row>
        <Button type="submit">Enviar</Button>
        <Button type="reset" variant="secondary">
          Restablecer
        </Button>
        <Button onClick={() => setMessage('Acción local')} variant="outline">
          Acción local
        </Button>
      </Row>
      <p role="status">{message}</p>
    </form>
  );
}

function AccessibilityExample() {
  const ref = useRef<HTMLButtonElement>(null);
  const [count, setCount] = useState(0);
  return (
    <>
      <p>
        Recorré con Tab y activá con Enter o Espacio. Disabled y loading quedan
        fuera del recorrido nativo. Los iconos son decorativos; sin texto
        visible es obligatorio aria-label o aria-labelledby.
      </p>
      <Row>
        <Button ref={ref} onClick={() => setCount((value) => value + 1)}>
          Activar
        </Button>
        <Button disabled>No disponible</Button>
        <Button loading>Procesando</Button>
        <Button variant="outline" onClick={() => ref.current?.focus()}>
          Enfocar acción
        </Button>
        <Button startIcon={<PlusIcon />} aria-label="Crear elemento" />
      </Row>
      <p role="status">Activaciones: {count}</p>
    </>
  );
}

const meta = {
  title: 'Components/Button',
  component: Button,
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
          'Acción nativa reutilizable. Requiere UIProvider. Primary es la acción principal; secondary es complementaria, outline reduce énfasis, ghost es mínima y danger utiliza feedback de error. Los tokens compartidos y semánticos controlan los estilos, sin component tokens adicionales. Loading fuerza disabled y aria-busy; reemplaza startIcon y conserva endIcon y el texto salvo loadingText. El indicador reserva espacio en el padding sin duplicar children. Un loadingText diferente puede cambiar las dimensiones. No incluye textos de carga predeterminados ni anuncia automáticamente resultados: la aplicación debe comunicar los cambios importantes. Los iconos son decorativos. Usá aria-label/aria-labelledby sin texto visible. type es button por defecto; submit/reset son explícitos. Todos los tamaños respetan sizing.touchTarget (44 px por defecto); lg también respeta sizing.control.lg. Los iconos y el espacio reservado siguen sizing.icon. Cambiá Theme y Appearance desde la toolbar. El foco y reduced-motion funcionan incluso con globalStyles deshabilitado.',
      },
    },
  },
  args: {
    children: 'Guardar cambios',
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    fullWidth: false,
    onClick: fn(),
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Contenido visible. No anidar controles interactivos.',
    },
    variant: {
      control: 'select',
      options: variants,
      table: { defaultValue: { summary: 'primary' } },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      table: { defaultValue: { summary: 'md' } },
    },
    type: {
      control: 'inline-radio',
      options: ['button', 'submit', 'reset'],
      table: { defaultValue: { summary: 'button' } },
    },
    disabled: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    loadingText: { control: 'text' },
    fullWidth: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    startIcon: { control: false },
    endIcon: { control: false },
    ref: { control: false },
    onClick: { control: false },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Variants: Story = {
  render: () => (
    <>
      <h1>Variantes</h1>
      <p>
        Cada acción combina significado, texto y estados. Danger utiliza fondo y
        texto semánticos de error; hover y active refuerzan el borde sin deducir
        colores nuevos.
      </p>
      {variants.map((variant) => (
        <Row key={variant}>
          <Button variant={variant}>{variant}</Button>
          <Button variant={variant} disabled>
            {variant} disabled
          </Button>
        </Row>
      ))}
    </>
  ),
};
export const Sizes: Story = {
  render: () => (
    <>
      <h1>Tamaños</h1>
      <p>
        Altura mínima, no fija. Todos conservan un área mínima de 44 px con el
        theme predeterminado; el tamaño también cambia padding, tipografía,
        icono y gap.
      </p>
      <Row>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Button key={size} size={size} startIcon={<PlusIcon />}>
            {size}
          </Button>
        ))}
      </Row>
    </>
  ),
};
export const WithIcons: Story = {
  render: () => (
    <>
      <h1>Iconos decorativos</h1>
      <Row>
        <Button startIcon={<PlusIcon />}>Crear</Button>
        <Button endIcon={<ArrowIcon />}>Continuar</Button>
        <Button startIcon={<PlusIcon />} endIcon={<ArrowIcon />}>
          Crear y continuar
        </Button>
      </Row>
    </>
  ),
};
export const Loading: Story = {
  render: () => (
    <>
      <h1>Loading</h1>
      <p>
        Disabled nativo impide activaciones. El indicador reemplaza al icono
        inicial. prefers-reduced-motion detiene su animación.
      </p>
      <Row>
        <Button loading>Guardar</Button>
        <Button loading loadingText="Guardando…">
          Guardar
        </Button>
        <Button loading startIcon={<PlusIcon />} endIcon={<ArrowIcon />}>
          Crear
        </Button>
      </Row>
      {variants.map((variant) => (
        <Row key={variant}>
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <Button key={size} variant={variant} size={size} loading>
              {variant} {size}
            </Button>
          ))}
        </Row>
      ))}
    </>
  ),
};
export const Disabled: Story = {
  render: () => (
    <>
      <h1>Disabled</h1>
      <Row>
        {variants.map((variant) => (
          <Button key={variant} variant={variant} disabled>
            {variant}
          </Button>
        ))}
      </Row>
    </>
  ),
};
export const FullWidth: Story = {
  render: () => (
    <>
      <h1>Full width</h1>
      <p>
        El contenedor determina el ancho disponible, incluyendo flex y grid.
      </p>
      <Frame>
        <Button fullWidth>Acción de ancho completo</Button>
      </Frame>
      <Frame $narrow>
        <Button fullWidth>Acción estrecha</Button>
      </Frame>
      <Row>
        <Button>Contenido</Button>
        <Button variant="outline">Otra acción</Button>
      </Row>
    </>
  ),
};
export const FormActions: Story = {
  render: () => (
    <>
      <h1>Acciones de formulario</h1>
      <FormExample />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Enviado');
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.type(canvas.getByRole('textbox'), 'Modificado');
    await userEvent.click(canvas.getByRole('button', { name: 'Restablecer' }));
    await expect(canvas.getByRole('textbox')).toHaveValue('Ejemplo');
  },
};
export const LongContent: Story = {
  render: () => (
    <>
      <h1>Contenido largo</h1>
      <Frame $narrow>
        <Button startIcon={<PlusIcon />} endIcon={<ArrowIcon />}>
          Confirmar todos los cambios pendientes de revisión
        </Button>
      </Frame>
      <Frame $narrow>
        <Button fullWidth>Unapalabraextraordinariamentelarga</Button>
      </Frame>
      <LargeText>
        <Frame>
          <Button fullWidth>
            Una acción con texto más grande que puede ocupar varias líneas
          </Button>
        </Frame>
      </LargeText>
    </>
  ),
};
export const Accessibility: Story = {
  render: () => (
    <>
      <h1>Accesibilidad</h1>
      <AccessibilityExample />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole('button', { name: 'Activar' });
    await userEvent.click(action);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Activaciones: 3',
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enfocar acción' }),
    );
    await expect(action).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'Enfocar acción' }),
    ).toHaveFocus();
  },
};
