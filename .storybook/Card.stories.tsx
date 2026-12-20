import type { Meta, StoryObj } from '@storybook/react-vite';
import { styled } from 'styled-components';
import { Button, Card, InputField } from '../src';
import type { CardPadding, CardVariant } from '../src';

const variants: CardVariant[] = ['outline', 'filled', 'elevated'];
const paddings: CardPadding[] = ['none', 'sm', 'md', 'lg'];
const Page = styled.main`
  max-inline-size: 72rem;
  margin-inline: auto;
  padding: ${({ theme }) => theme.spacing[6]};
`;
const Stack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing[6]};
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
`;
function Example() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Datos personales</Card.Title>
        <Card.Description>
          Actualizá tu información de contacto.
        </Card.Description>
      </Card.Header>
      <Card.Content>Contenido personalizable.</Card.Content>
      <Card.Footer align="end">
        <Button variant="outline">Cancelar</Button>
        <Button>Guardar</Button>
      </Card.Footer>
    </Card>
  );
}
const meta = {
  title: 'Components/Card',
  component: Card,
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
          'Contenedor de presentación compuesto. Card usa div sin roles, foco ni interactividad automática. Header, Content y Footer no agregan padding: Card controla el padding y el gap vertical. Title es h3 por defecto y permite h2–h6 o span mediante as; la aplicación conserva la jerarquía de encabezados. Las variantes usan tokens semánticos existentes; no se añadieron component tokens.',
      },
    },
  },
  args: {
    variant: 'outline',
    padding: 'md',
    fullWidth: true,
    children: 'Contenido personalizable',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    padding: { control: 'inline-radio', options: paddings },
    fullWidth: { control: 'boolean' },
    children: { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Variants: Story = {
  render: () => (
    <Grid>
      {variants.map((variant) => (
        <Card key={variant} variant={variant}>
          <Card.Title>{variant}</Card.Title>
          <Card.Description>
            La misma composición con tokens del theme activo.
          </Card.Description>
        </Card>
      ))}
    </Grid>
  ),
};
export const Padding: Story = {
  render: () => (
    <Stack>
      {paddings.map((padding) => (
        <Card key={padding} padding={padding}>
          <Card.Content>
            Padding {padding}; las secciones no lo duplican.
          </Card.Content>
        </Card>
      ))}
    </Stack>
  ),
};
export const Composition: Story = {
  render: () => (
    <Stack>
      <Card>Contenido directo</Card>
      <Card>
        <Card.Header>
          <Card.Title>Título</Card.Title>
          <Card.Description>Descripción opcional</Card.Description>
        </Card.Header>
      </Card>
      <Example />
    </Stack>
  ),
};
export const WithActions: Story = {
  render: () => (
    <Card>
      <Card.Title>Acciones ajustables</Card.Title>
      <Card.Footer align="between">
        <Button variant="outline">Acción secundaria extensa</Button>
        <Button>Confirmar</Button>
      </Card.Footer>
    </Card>
  ),
};
export const WithForm: Story = {
  render: () => (
    <form onSubmit={(event) => event.preventDefault()}>
      <Card>
        <Card.Header>
          <Card.Title>Perfil</Card.Title>
        </Card.Header>
        <Card.Content>
          <InputField label="Nombre" required />
        </Card.Content>
        <Card.Footer align="end">
          <Button type="submit">Guardar</Button>
        </Card.Footer>
      </Card>
    </form>
  ),
};
export const Statistics: Story = {
  render: () => (
    <Card>
      <Card.Description>Cumplimiento semanal</Card.Description>
      <Card.Content>
        <strong>85%</strong>
      </Card.Content>
    </Card>
  ),
};
export const MediaContent: Story = {
  render: () => (
    <Card padding="none">
      <div
        aria-label="Contenido multimedia de ejemplo"
        style={{
          aspectRatio: '16 / 9',
          background: 'currentColor',
          opacity: 0.12,
        }}
      />
      <Card.Content>
        El contenido multimedia se provee mediante children.
      </Card.Content>
    </Card>
  ),
};
export const NestedCards: Story = {
  render: () => (
    <Card>
      <Card.Title>Exterior</Card.Title>
      <Card.Content>
        <Card variant="filled">
          <Card.Title>Interior</Card.Title>
        </Card>
      </Card.Content>
    </Card>
  ),
};
export const GridLayout: Story = {
  render: () => (
    <Grid>
      {['Uno', 'Dos', 'Tres'].map((title) => (
        <Card key={title}>
          <Card.Title>{title}</Card.Title>
          <Card.Content>Layout exclusivo de la story.</Card.Content>
        </Card>
      ))}
    </Grid>
  ),
};
export const FullWidth: Story = {
  render: () => (
    <Stack>
      <Card>Ocupa el contenedor.</Card>
      <Card fullWidth={false}>Ancho intrínseco.</Card>
    </Stack>
  ),
};
export const LongContent: Story = {
  render: () => (
    <Card>
      <Card.Title>
        Un título largo que puede ocupar varias líneas sin truncarse
      </Card.Title>
      <Card.Description>
        Una descripción larga conserva su interlineado y se adapta a
        contenedores estrechos mediante el flujo normal del documento.
      </Card.Description>
      <Card.Footer>
        <Button>Una acción extensa que también puede ajustarse</Button>
      </Card.Footer>
    </Card>
  ),
};
export const Accessibility: Story = {
  render: () => (
    <section aria-labelledby="card-accessibility-title">
      <Card>
        <Card.Header>
          <Card.Title as="h2" id="card-accessibility-title">
            Jerarquía correcta
          </Card.Title>
          <Card.Description>
            La tarjeta no entra en el tab order; sólo sus acciones nativas
            reciben foco.
          </Card.Description>
        </Card.Header>
        <Card.Footer>
          <Button>Acción enfocable</Button>
        </Card.Footer>
      </Card>
    </section>
  ),
};
