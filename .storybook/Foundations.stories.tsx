import type { CSSProperties, ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { styled, useTheme } from 'styled-components';
import { primitiveTokens, useColorMode } from '../src';

const Page = styled.main`
  max-width: 76rem;
  margin: auto;
  padding: ${({ theme }) => theme.spacing[6]};
  color: ${({ theme }) => theme.colors.textPrimary};
  background: ${({ theme }) => theme.colors.background};
  min-height: 100vh;
  h1,
  h2 {
    font-family: ${({ theme }) => theme.typography.headingFontFamily};
  }
  h1 {
    font-size: ${({ theme }) => theme.typography.roles.heading.fontSize};
  }
  h2 {
    margin-top: ${({ theme }) => theme.spacing[8]};
  }
  code {
    font-family: ${({ theme }) => theme.typography.monoFontFamily};
    overflow-wrap: anywhere;
  }
  p {
    max-width: 65ch;
  }
  pre {
    max-width: 100%;
    overflow-x: auto;
  }
`;
const Grid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing[4]};
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
`;
const Sample = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.surface};
  border: ${({ theme }) => theme.borderWidth.thin} solid
    ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  min-width: 0;
  overflow-wrap: anywhere;
`;
const Swatch = styled.div<{ $color: string }>`
  background: ${({ $color }) => $color};
  height: ${({ theme }) => theme.spacing[16]};
  border-radius: ${({ theme }) => theme.radius.sm};
  border: ${({ theme }) => theme.borderWidth.thin} solid
    ${({ theme }) => theme.colors.border};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;
const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  th,
  td {
    text-align: left;
    padding: ${({ theme }) => theme.spacing[3]};
    border-bottom: ${({ theme }) => theme.borderWidth.thin} solid
      ${({ theme }) => theme.colors.border};
  }
`;
const MotionSample = styled.button<{ $duration: string }>`
  color: ${({ theme }) => theme.colors.onPrimary};
  background: ${({ theme }) => theme.colors.primary};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  min-height: ${({ theme }) => theme.sizing.touchTarget};
  padding: ${({ theme }) => theme.spacing[4]};
  cursor: pointer;
  transition: transform ${({ $duration }) => $duration}
    ${({ theme }) => theme.motion.easing.standard};
  &:hover,
  &:focus-visible {
    transform: translateY(-0.25rem);
  }
`;

function Layout({ title, children }: { title: string; children: ReactNode }) {
  const { mode, resolvedMode } = useColorMode();
  return (
    <Page>
      <p>
        FEDESAN UI / FOUNDATIONS · {mode} → {resolvedMode}
      </p>
      <h1>{title}</h1>
      {children}
    </Page>
  );
}

function Values({ values, path }: { values: object; path: string }) {
  return (
    <Table>
      <caption>
        <code>{path}</code>
      </caption>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Valor resuelto</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(values).map(([name, value]: [string, unknown]) => (
          <tr key={name}>
            <th scope="row">
              <code>{name}</code>
            </th>
            <td>
              <code>{String(value)}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function IntroductionPage() {
  return (
    <Layout title="Fedesan UI">
      <p>
        Un lenguaje visual compartido. Cada aplicación conserva su identidad,
        los componentes compartirán contratos y comportamiento.
      </p>
      <Grid>
        <Sample>
          <h2>Tokens</h2>
          <p>
            Primitivos para las escalas. Semánticos para expresar intención. Los
            futuros componentes consumirán tokens semánticos.
          </p>
        </Sample>
        <Sample>
          <h2>Identidad y apariencia</h2>
          <p>
            Usá las barras Theme y Appearance para explorar tres identidades con
            modos light, dark y system.
          </p>
        </Sample>
        <Sample>
          <h2>Accesibilidad</h2>
          <p>
            Contraste AA en las combinaciones documentadas, foco visible,
            tipografía relativa y movimiento reducido. Las marcas personalizadas
            deben volver a validar estas condiciones.
          </p>
        </Sample>
      </Grid>
      <p>
        Etapa 1: foundations. Los elementos visuales de esta documentación son
        demostraciones internas de Storybook.
      </p>
    </Layout>
  );
}

function ColorsPage() {
  const { colors } = useTheme();
  return (
    <Layout title="Colors">
      <p>
        Usá roles como <code>theme.colors.textPrimary</code> en lugar de colores
        concretos. Texto y fondos están verificados en el tema predeterminado;
        no todas las combinaciones arbitrarias son válidas.
      </p>
      <h2>Roles semánticos</h2>
      <Grid>
        {Object.entries(colors)
          .filter(([, value]) => typeof value === 'string')
          .map(([name, value]) => (
            <Sample key={name}>
              <Swatch $color={String(value)} />
              <strong>{name}</strong>
              <p>
                <code>{String(value)}</code>
              </p>
            </Sample>
          ))}
      </Grid>
      <h2>Combinaciones de acción y feedback</h2>
      <Grid>
        {(['primary', 'secondary'] as const).map((key) => (
          <Sample
            key={key}
            style={{
              background: colors[key],
              color: key === 'primary' ? colors.onPrimary : colors.onSecondary,
            }}
          >
            {key} / on{key === 'primary' ? 'Primary' : 'Secondary'}
          </Sample>
        ))}
        {(['success', 'warning', 'error', 'info'] as const).map((key) => (
          <Sample
            key={key}
            style={{
              color: colors[key].text,
              background: colors[key].background,
              borderColor: colors[key].border,
            }}
          >
            <strong>{key}</strong>
            <Values values={colors[key]} path={`theme.colors.${key}`} />
          </Sample>
        ))}
      </Grid>
      <h2>Paletas primitivas</h2>
      {Object.entries(primitiveTokens.palette).map(([name, palette]) => (
        <section key={name}>
          <h3>{name}</h3>
          <Grid>
            {Object.entries(palette).map(([step, color]) => (
              <Sample key={step}>
                <Swatch $color={color} />
                <code>
                  {name}.{step}: {color}
                </code>
              </Sample>
            ))}
          </Grid>
        </section>
      ))}
    </Layout>
  );
}

function TypographyPage() {
  const { typography: t } = useTheme();
  return (
    <Layout title="Typography">
      <p>
        Fuentes del sistema; las aplicaciones cargan sus propias fuentes. Los
        roles son tokens independientes de las escalas y pueden personalizarse
        explícitamente.
      </p>
      <Values
        values={{
          fontFamily: t.fontFamily,
          headingFontFamily: t.headingFontFamily,
          monoFontFamily: t.monoFontFamily,
        }}
        path="theme.typography"
      />
      {Object.entries(t.roles).map(([name, role]) => (
        <Sample key={name} style={{ marginBlock: '1rem' }}>
          <p
            style={{
              ...role,
              fontFamily:
                name === 'display' || name === 'heading'
                  ? t.headingFontFamily
                  : t.fontFamily,
            }}
          >
            {name} · Diseñar con intención
          </p>
          <Values values={role} path={`theme.typography.roles.${name}`} />
        </Sample>
      ))}
      <h2>Tamaños</h2>
      {Object.entries(t.fontSize).map(([name, size]) => (
        <p key={name} style={{ fontSize: size }}>
          {name} / {size} — Fedesan UI
        </p>
      ))}
      <h2>Pesos</h2>
      {Object.entries(t.fontWeight).map(([name, weight]) => (
        <p key={name} style={{ fontWeight: weight }}>
          {name}: {weight} — Diseñar con claridad
        </p>
      ))}
      <h2>Interlineado</h2>
      {Object.entries(t.lineHeight).map(([name, height]) => (
        <Sample key={name} style={{ lineHeight: height }}>
          <strong>
            {name}: {height}
          </strong>
          <p>
            Texto de ejemplo para comparar la distancia entre líneas.
            <br />
            La lectura cómoda guía el ritmo de la interfaz.
          </p>
        </Sample>
      ))}
      <h2>Espaciado de letras</h2>
      {Object.entries(t.letterSpacing).map(([name, spacing]) => (
        <p key={name} style={{ letterSpacing: spacing }}>
          {name}: {spacing} — Fedesan UI
        </p>
      ))}
      <p style={{ fontFamily: t.monoFontFamily }}>
        const theme = createTheme();
      </p>
    </Layout>
  );
}

function SpacingPage() {
  const theme = useTheme();
  return (
    <Layout title="Spacing">
      <p>
        Escala de 4 px expresada en rem. Ejemplo:{' '}
        <code>padding: theme.spacing[4]</code>.
      </p>
      {Object.entries(theme.spacing).map(([name, value]) => (
        <Sample key={name}>
          <code>
            spacing.{name}: {value}
          </code>
          <div
            style={{
              width: value,
              height: theme.spacing[4],
              background: theme.colors.primary,
              marginTop: theme.spacing[2],
            }}
          />
        </Sample>
      ))}
    </Layout>
  );
}

function SizingPage() {
  const theme = useTheme();
  return (
    <Layout title="Sizing">
      <p>
        Control sm/md/lg define el tamaño visual; el área táctil debe alcanzar
        al menos <code>{theme.sizing.touchTarget}</code> (44 px con fuente raíz
        de 16 px). El mínimo AA de WCAG 2.2 es 24 × 24 CSS px, con excepciones;
        44 px facilita el uso móvil.
      </p>
      {Object.entries({
        control: theme.sizing.control,
        icon: theme.sizing.icon,
      }).map(([group, values]) => (
        <section key={group}>
          <h2>{group}</h2>
          <Grid>
            {Object.entries(values).map(([name, value]) => (
              <Sample key={name}>
                <code>
                  sizing.{group}.{name}: {value}
                </code>
                <div
                  style={{
                    width: value,
                    height: value,
                    background: theme.colors.primary,
                    borderRadius: theme.radius.sm,
                    marginTop: theme.spacing[3],
                  }}
                />
              </Sample>
            ))}
          </Grid>
        </section>
      ))}
    </Layout>
  );
}

function RadiusPage() {
  const theme = useTheme();
  return (
    <Layout title="Border Radius">
      <p>
        Personalizá <code>radius.md</code> para ajustar las formas de una
        identidad.
      </p>
      <Grid>
        {Object.entries(theme.radius).map(([name, value]) => (
          <Sample key={name}>
            <div
              style={{
                height: theme.spacing[20],
                background: theme.colors.primary,
                borderRadius: value,
              }}
            />
            <p>
              <code>
                radius.{name}: {value}
              </code>
            </p>
          </Sample>
        ))}
      </Grid>
    </Layout>
  );
}

function BorderPage() {
  const theme = useTheme();
  return (
    <Layout title="Border Width">
      <p>
        Grosores compartidos; el color del borde pertenece a los roles
        semánticos.
      </p>
      <Grid>
        {Object.entries(theme.borderWidth).map(([name, value]) => (
          <Sample key={name}>
            <div
              style={{
                height: theme.spacing[16],
                border: `${value} solid ${theme.colors.borderStrong}`,
              }}
            />
            <p>
              <code>
                borderWidth.{name}: {value}
              </code>
            </p>
          </Sample>
        ))}
      </Grid>
    </Layout>
  );
}

function ShadowsPage() {
  const theme = useTheme();
  return (
    <Layout title="Shadows">
      <p>
        Elevación moderada y específica del modo activo. Una sombra no reemplaza
        los bordes ni comunica significado por sí sola.
      </p>
      <Grid>
        {Object.entries(theme.shadows).map(([name, value]) => (
          <Sample
            key={name}
            style={{ boxShadow: value, minHeight: theme.spacing[24] }}
          >
            <strong>{name}</strong>
            <p>
              <code>{value}</code>
            </p>
          </Sample>
        ))}
      </Grid>
    </Layout>
  );
}

function BreakpointsPage() {
  const theme = useTheme();
  return (
    <Layout title="Breakpoints">
      <p>
        Mobile-first: estilos base para pantallas pequeñas y{' '}
        <code>min-width</code> para expandir el layout.
      </p>
      <Values values={theme.breakpoints} path="theme.breakpoints" />
      <pre>
        <code>{`@media (min-width: ${theme.breakpoints.tablet}) {\n  /* expandir layout */\n}`}</code>
      </pre>
    </Layout>
  );
}

function MotionPage() {
  const theme = useTheme();
  return (
    <Layout title="Motion">
      <p>
        Pasá el puntero o enfocá cada muestra con Tab. GlobalStyles reduce las
        duraciones a 0.01ms cuando el sistema solicita movimiento reducido.
      </p>
      <Grid>
        {Object.entries(theme.motion.duration).map(([name, value]) => (
          <MotionSample key={name} $duration={value}>
            {name}: {value}
          </MotionSample>
        ))}
      </Grid>
      <Values values={theme.motion.easing} path="theme.motion.easing" />
      <Values
        values={theme.motion.defaultTransition}
        path="theme.motion.defaultTransition"
      />
    </Layout>
  );
}

function ZIndexPage() {
  const theme = useTheme();
  return (
    <Layout title="Z-Index">
      <p>
        Usá niveles semánticos dentro de un contexto de apilamiento conocido. Un
        z-index alto no atraviesa otros stacking contexts.
      </p>
      <Values values={theme.zIndex} path="theme.zIndex" />
      <div style={{ position: 'relative', height: theme.spacing[24] }}>
        {Object.entries(theme.zIndex).map(([name, value], index) => (
          <Sample
            key={name}
            style={{
              position: 'absolute',
              left: `${index * 8}%`,
              top: `${index * 4}px`,
              zIndex: value,
              background:
                index % 2 ? theme.colors.surfaceMuted : theme.colors.surface,
            }}
          >
            {name}
          </Sample>
        ))}
      </div>
    </Layout>
  );
}

function ThemingPage() {
  const theme = useTheme();
  const { mode, resolvedMode, setMode } = useColorMode();
  const actionStyle: CSSProperties = {
    background: theme.colors.primary,
    color: theme.colors.onPrimary,
    border: 0,
    padding: theme.spacing[3],
    borderRadius: theme.radius.md,
    minHeight: theme.sizing.touchTarget,
  };
  return (
    <Layout title="Theming">
      <p>
        El mismo contenido utiliza los tokens del tema activo. Cambiá Theme y
        Appearance desde la barra superior. Storybook controla el modo y recibe
        los cambios solicitados desde el hook.
      </p>
      <Sample>
        <h2>Una identidad, múltiples aplicaciones</h2>
        <p>
          Superficie, tipografía, foco, radios y acciones comparten el mismo
          contrato.
        </p>
        <button
          style={actionStyle}
          onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
        >
          Cambiar apariencia
        </button>
        <p>
          Seleccionado: {mode} · Resuelto: {resolvedMode}
        </p>
      </Sample>
      <pre>
        <code>{`const theme = createTheme({\n  radius: { md: '0.75rem' },\n  light: { colors: { primary: '#5b21b6', onPrimary: '#ffffff',\n    primaryHover: '#4c1d95', primaryActive: '#3b0764' } },\n});\n\n<UIProvider theme={theme} defaultMode="system">\n  <App />\n</UIProvider>`}</code>
      </pre>
      <p>
        Los overrides profundos conservan el resto del theme. No se deducen
        hover, active ni colores de contraste: personalizalos juntos y verificá
        accesibilidad. Los futuros component tokens se agregarán cuando existan
        sus componentes.
      </p>
    </Layout>
  );
}

const meta = {
  title: 'Foundations',
  parameters: { controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Introduction: Story = { render: () => <IntroductionPage /> };
export const Colors: Story = { render: () => <ColorsPage /> };
export const Typography: Story = { render: () => <TypographyPage /> };
export const Spacing: Story = { render: () => <SpacingPage /> };
export const Sizing: Story = { render: () => <SizingPage /> };
export const BorderRadius: Story = { render: () => <RadiusPage /> };
export const BorderWidth: Story = { render: () => <BorderPage /> };
export const Shadows: Story = { render: () => <ShadowsPage /> };
export const Breakpoints: Story = { render: () => <BreakpointsPage /> };
export const Motion: Story = { render: () => <MotionPage /> };
export const ZIndex: Story = { name: 'Z-Index', render: () => <ZIndexPage /> };
export const Theming: Story = { render: () => <ThemingPage /> };
