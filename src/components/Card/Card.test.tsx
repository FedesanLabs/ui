import { createRef } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  InputField,
  UIProvider,
  createTheme,
  defaultTheme,
} from '../../index';
import type { CardPadding, CardVariant, ResolvedColorMode } from '../../index';

function renderCard(children: ReactNode) {
  return render(<UIProvider globalStyles={false}>{children}</UIProvider>);
}

describe('Card', () => {
  it('exposes the same section implementations as compound and named exports', () => {
    expect(Card.Header).toBe(CardHeader);
    expect(Card.Title).toBe(CardTitle);
    expect(Card.Description).toBe(CardDescription);
    expect(Card.Content).toBe(CardContent);
    expect(Card.Footer).toBe(CardFooter);
  });

  it('renders a presentational div with its defaults and arbitrary children', () => {
    renderCard(<Card data-context="summary">Contenido</Card>);
    const card = screen.getByText('Contenido');
    expect(card?.tagName).toBe('DIV');
    expect(card).toHaveAttribute('data-context', 'summary');
    expect(card).not.toHaveAttribute('role');
    expect(card).not.toHaveAttribute('tabindex');
    expect(card).toHaveStyle({ inlineSize: '100%' });
  });

  it('composes all optional sections with appropriate elements', () => {
    renderCard(
      <Card>
        <Card.Header data-testid="header">
          <Card.Title>Perfil</Card.Title>
          <Card.Description>Información personal</Card.Description>
        </Card.Header>
        <Card.Content data-testid="content">Contenido</Card.Content>
        <Card.Footer data-testid="footer">Acciones</Card.Footer>
      </Card>,
    );
    expect(screen.getByTestId('header')).toBeInstanceOf(HTMLDivElement);
    expect(
      screen.getByRole('heading', { name: 'Perfil', level: 3 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Información personal').tagName).toBe('P');
    expect(screen.getByTestId('content')).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByTestId('footer')).toBeInstanceOf(HTMLDivElement);
  });

  it('allows title semantics without a generic polymorphic API', () => {
    renderCard(
      <>
        <Card.Title as="h2">Título de sección</Card.Title>
        <Card.Title as="span">Etiqueta visual</Card.Title>
      </>,
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Título de sección',
    );
    expect(screen.getByText('Etiqueta visual').tagName).toBe('SPAN');
  });

  it('forwards native attributes, events and refs to their corresponding elements', async () => {
    const user = userEvent.setup();
    const cardRef = createRef<HTMLDivElement>();
    const titleRef = createRef<HTMLHeadingElement>();
    const onClick = vi.fn();
    renderCard(
      <Card
        ref={cardRef}
        id="account-card"
        aria-label="Cuenta"
        onClick={onClick}
      >
        <Card.Title ref={titleRef}>Cuenta</Card.Title>
      </Card>,
    );
    const card = screen.getByLabelText('Cuenta');
    expect(cardRef.current).toBe(card);
    expect(titleRef.current).toBe(screen.getByRole('heading'));
    await user.click(card);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not leak visual props to the DOM', () => {
    renderCard(
      <Card variant="elevated" padding="lg" fullWidth={false}>
        <Card.Footer align="between">Acciones</Card.Footer>
      </Card>,
    );
    const card = screen.getByText('Acciones').parentElement?.parentElement;
    for (const attribute of [
      'variant',
      'padding',
      'fullwidth',
      '$variant',
      '$padding',
      '$fullwidth',
    ])
      expect(card).not.toHaveAttribute(attribute);
    expect(screen.getByText('Acciones').parentElement).not.toHaveAttribute(
      'align',
    );
  });

  it('keeps native interactive children working in a form', async () => {
    const user = userEvent.setup();
    const submit = vi.fn((event: FormEvent<HTMLFormElement>) =>
      event.preventDefault(),
    );
    renderCard(
      <form onSubmit={submit}>
        <Card>
          <Card.Content>
            <InputField label="Nombre" defaultValue="Ada" />
          </Card.Content>
          <Card.Footer>
            <Button type="submit">Guardar</Button>
          </Card.Footer>
        </Card>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(submit).toHaveBeenCalledOnce();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Ada');
  });
});

describe.each(['light', 'dark'] satisfies ResolvedColorMode[])(
  'Card theming in %s',
  (mode) => {
    it.each(['outline', 'filled', 'elevated'] satisfies CardVariant[])(
      'uses semantic tokens for %s',
      (variant) => {
        const theme = defaultTheme[mode];
        const backgrounds = {
          outline: theme.colors.surface,
          filled: theme.colors.surfaceMuted,
          elevated: theme.colors.surfaceElevated,
        };
        render(
          <UIProvider mode={mode} globalStyles={false}>
            <Card variant={variant}>Card</Card>
          </UIProvider>,
        );
        expect(screen.getByText('Card')).toHaveStyle({
          backgroundColor: backgrounds[variant],
        });
      },
    );

    it.each(['none', 'sm', 'md', 'lg'] satisfies CardPadding[])(
      'resolves %s padding and custom tokens',
      (padding) => {
        const custom = createTheme({ spacing: { 4: '20px' } });
        render(
          <UIProvider mode={mode} theme={custom} globalStyles={false}>
            <Card padding={padding}>Card</Card>
          </UIProvider>,
        );
        const expected = {
          none: '0px',
          sm: '0.75rem',
          md: '20px',
          lg: '1.5rem',
        }[padding];
        expect(screen.getByText('Card')).toHaveStyle({
          padding: expected,
        });
      },
    );
  },
);
