import type { Meta, StoryObj } from '@storybook/react-vite';
import { styled } from 'styled-components';
import { Badge, Button, Card } from '../src';
import type { BadgeColor, BadgeSize, BadgeVariant } from '../src';

const colors: BadgeColor[] = [
  'neutral',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'info',
];
const variants: BadgeVariant[] = ['soft', 'solid', 'outline'];
const sizes: BadgeSize[] = ['sm', 'md', 'lg'];
const Page = styled.main`
  max-inline-size: 72rem;
  margin-inline: auto;
  padding: ${({ theme }) => theme.spacing[6]};
`;
const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-block: ${({ theme }) => theme.spacing[4]};
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
`;
function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <path d="m5 12 4 4L19 6" />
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

const meta = {
  title: 'Components/Badge',
  component: Badge,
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
          'Etiqueta visual compacta y no interactiva. Color expresa intención semántica y variant su énfasis. Icons y dot son decorativos; startIcon tiene prioridad sobre dot. No agrega roles, foco, live regions ni comportamiento de click. Usa tokens semánticos y radius.full; feedback.onMain define el contenido contrastable de los badges solid.',
      },
    },
  },
  args: {
    children: 'Pendiente',
    color: 'neutral',
    variant: 'soft',
    size: 'md',
    dot: false,
  },
  argTypes: {
    children: { control: 'text' },
    color: { control: 'select', options: colors },
    variant: { control: 'inline-radio', options: variants },
    size: { control: 'inline-radio', options: sizes },
    dot: { control: 'boolean' },
    startIcon: { control: false },
    endIcon: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Colors: Story = {
  render: () => (
    <Row>
      {colors.map((color) => (
        <Badge key={color} color={color}>
          {color}
        </Badge>
      ))}
    </Row>
  ),
};
export const Variants: Story = {
  render: () => (
    <Row>
      {variants.map((variant) => (
        <Badge key={variant} color="success" variant={variant}>
          {variant}
        </Badge>
      ))}
    </Row>
  ),
};
export const ColorMatrix: Story = {
  render: () => (
    <Grid>
      {colors.map((color) => (
        <Card key={color} padding="sm">
          <strong>{color}</strong>
          <Row>
            {variants.map((variant) => (
              <Badge key={variant} color={color} variant={variant}>
                {variant}
              </Badge>
            ))}
          </Row>
        </Card>
      ))}
    </Grid>
  ),
};
export const Sizes: Story = {
  render: () => (
    <Row>
      {sizes.map((size) => (
        <Badge key={size} size={size} startIcon={<CheckIcon />}>
          {size}
        </Badge>
      ))}
      {sizes.map((size) => (
        <Badge key={`dot-${size}`} color="success" size={size} dot>
          Active
        </Badge>
      ))}
    </Row>
  ),
};
export const WithIcons: Story = {
  render: () => (
    <Row>
      <Badge color="success" startIcon={<CheckIcon />}>
        Verified
      </Badge>
      <Badge color="info" endIcon={<ArrowIcon />}>
        Details
      </Badge>
      <Badge color="warning" startIcon={<CheckIcon />} endIcon={<ArrowIcon />}>
        Review
      </Badge>
    </Row>
  ),
};
export const WithDot: Story = {
  render: () => (
    <Row>
      {colors.map((color) => (
        <Badge key={color} color={color} dot>
          {color}
        </Badge>
      ))}
      <Badge color="success" dot startIcon={<CheckIcon />}>
        Icon wins
      </Badge>
    </Row>
  ),
};
export const WithCard: Story = {
  render: () => (
    <Card>
      <Card.Header>
        <Card.Title>Service status</Card.Title>
        <Badge color="success" dot>
          Operational
        </Badge>
      </Card.Header>
      <Card.Content>All services are working normally.</Card.Content>
      <Card.Footer>
        <Button variant="outline">View details</Button>
      </Card.Footer>
    </Card>
  ),
};
export const InlineContent: Story = {
  render: () => (
    <p>
      The deployment is <Badge color="success">complete</Badge> and ready for
      review.
    </p>
  ),
};
export const LongContent: Story = {
  render: () => (
    <div style={{ maxInlineSize: '14rem' }}>
      <Badge color="info">
        A long label can wrap inside a constrained container without truncation
      </Badge>
    </div>
  ),
};
export const Accessibility: Story = {
  render: () => (
    <section>
      <p>
        <Badge color="success" startIcon={<CheckIcon />}>
          Completed
        </Badge>{' '}
        communicates the state with text; the icon is decorative.
      </p>
      <p>This Badge has no automatic focus, status role, or live region.</p>
    </section>
  ),
};
