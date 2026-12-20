# Fedesan UI

Librería React de Fedesan Labs: componentes y comportamientos compartidos, con identidad visual configurable por aplicación. Paquete ESM `@fedesanlabs/ui`, independiente del dominio, backend, router y autenticación.

**Estado: Foundations, Button, InputField, Card y Badge implementados.** Incluye tokens, themes light/dark, `UIProvider`, `useColorMode`, estilos globales opcionales y documentación visual. Los demás componentes, Radix, Lucide, publicación en GitHub Packages y despliegue de Storybook en `ui.fedesan.com` quedan para etapas posteriores. No se publicó este paquete.

## Desarrollo

Node.js >= 22.18 y npm >= 10. Las versiones verificadas están fijadas en `package-lock.json`; usar `npm ci`. En PowerShell con ejecución de scripts restringida, usar `npm.cmd`.

```sh
npm ci
npm run storybook
```

Stack: React, TypeScript estricto, Vite Library Mode, styled-components, Storybook, Vitest, React Testing Library, ESLint y Prettier. No se requieren fuentes, servicios ni recursos externos para la documentación.

| Comando                             | Propósito                                                   |
| ----------------------------------- | ----------------------------------------------------------- |
| `npm run dev` / `npm run storybook` | Storybook en puerto 6006                                    |
| `npm run typecheck`                 | TypeScript de código, tests, stories y configuración        |
| `npm run lint`                      | ESLint sin warnings                                         |
| `npm test`                          | Pruebas de comportamiento, SSR y contraste                  |
| `npm run test:watch`                | Pruebas en modo watch                                       |
| `npm run test:coverage`             | Cobertura informativa                                       |
| `npm run format`                    | Aplicar Prettier                                            |
| `npm run format:check`              | Verificar formato                                           |
| `npm run build`                     | Typecheck, ESM, declaraciones y source map en `dist/`       |
| `npm run build-storybook`           | Documentación estática en `storybook-static/`               |
| `npm run verify:package`            | Build, inspección del tarball y consumidor externo temporal |

La verificación externa usa la caché local de npm en modo offline; requiere los paquetes del lockfile disponibles en esa caché y permiso para escribirla. Instala el tarball en un directorio temporal fuera del repositorio, comprueba tipos con `skipLibCheck: false`, imports ESM, SSR, peers compartidos y un build de Vite, y elimina el directorio al finalizar. No publica nada.

## Consumo

React, React DOM y styled-components son peers; instalarlos en la aplicación. Los rangos actuales se limitan a las líneas efectivamente utilizadas: React/React DOM `^19.3.1`, styled-components `^6.7.0`.

Una vez disponible el paquete en el registro configurado:

```sh
npm install @fedesanlabs/ui react react-dom styled-components
```

Para probar antes de publicar: ejecutar `npm pack` en este repositorio e instalar el archivo `.tgz` desde la aplicación. El paquete solamente expone su entrada pública, sin imports de `src/`.

```tsx
import { createRoot } from 'react-dom/client';
import { Button, UIProvider, createTheme, useColorMode } from '@fedesanlabs/ui';

// Crear fuera del render para mantener una identidad estable.
const theme = createTheme({
  typography: { fontFamily: 'system-ui, sans-serif' },
  radius: { md: '0.75rem' },
  light: {
    colors: {
      primary: '#5b21b6',
      onPrimary: '#ffffff',
      primaryHover: '#4c1d95',
      primaryActive: '#3b0764',
      focusRing: '#6d28d9',
    },
  },
  dark: {
    colors: {
      primary: '#c4b5fd',
      onPrimary: '#2e1065',
      primaryHover: '#ddd6fe',
      primaryActive: '#ede9fe',
      focusRing: '#c4b5fd',
    },
  },
});

function Application() {
  const { mode, resolvedMode, setMode } = useColorMode();
  return (
    <main>
      <h1>Mi aplicación</h1>
      <p>
        Apariencia: {mode} / {resolvedMode}
      </p>
      <Button onClick={() => setMode('light')}>Claro</Button>
      <Button variant="secondary" onClick={() => setMode('dark')}>
        Oscuro
      </Button>
      <Button variant="outline" onClick={() => setMode('system')}>
        Sistema
      </Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <UIProvider
    theme={theme}
    defaultMode="system"
    persistMode
    storageKey="mi-app:appearance"
  >
    <Application />
  </UIProvider>,
);
```

También funciona simplemente `<UIProvider><Application /></UIProvider>` sin un theme personalizado.

## Button

`Button` representa exclusivamente un `<button>` nativo. Su API extiende los atributos HTML y acepta referencias a `HTMLButtonElement` como prop de React 19. No admite `as`, `asChild`, navegación ni comportamiento de enlace.

```tsx
import { Button } from '@fedesanlabs/ui';
import type { ButtonProps, ButtonSize, ButtonVariant } from '@fedesanlabs/ui';
import { useRef } from 'react';

function Actions({ saving }: { saving: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button ref={ref} type="submit" loading={saving} loadingText="Guardando…">
        Guardar cambios
      </Button>
      <Button variant="outline" size="sm">
        Cancelar
      </Button>
      <Button variant="danger" disabled={saving}>
        Eliminar
      </Button>
      <Button fullWidth endIcon={<span>→</span>}>
        Continuar
      </Button>
    </>
  );
}
```

Renderizar dentro de `UIProvider`. Los valores predeterminados son `variant="primary"`, `size="md"`, `type="button"`, `loading={false}`, `disabled={false}` y `fullWidth={false}`. `startIcon`, `endIcon` y `loadingText` no tienen valor predeterminado. Variantes: primary, secondary, outline, ghost y danger. Tamaños: sm, md y lg.

- `loading` fuerza disabled nativo y aria-busy, conserva los colores de la variante e impide nuevas activaciones. Sin loadingText conserva children; con loadingText usa ese texto hasta finalizar la carga. La aplicación proporciona todos los textos y comunica los resultados importantes; aria-busy no sustituye una región de estado cuando sea necesaria.
- El indicador interno es decorativo y reemplaza startIcon; endIcon permanece visible. Respeta movimiento reducido incluso con estilos globales deshabilitados. El padding reserva espacio para que activar loading sin cambiar el texto no modifique las dimensiones. Un loadingText diferente puede cambiar el ancho o la altura.
- Los iconos se reciben como ReactNode, sin clonar sus elementos ni depender de una librería de iconografía. Son decorativos, inertes y no aportan texto al nombre accesible. No anidar controles interactivos en los iconos ni en children. Sin texto visible, proporcionar aria-label o aria-labelledby.
- Todos los tamaños tienen una altura mínima equivalente al máximo entre `sizing.control[size]` y `sizing.touchTarget`: por defecto sm/md >= 44 px y lg >= 48 px, con crecimiento natural por texto/padding. También cambian tipografía, padding, iconos y separación. No hay altura fija ni truncamiento del texto. El contenedor debe dejar espacio suficiente para padding e iconos.
- `fullWidth` ocupa el ancho disponible en flex/grid; sin él, el ancho sigue al contenido. `type="submit"` y `type="reset"` mantienen el comportamiento del formulario; el valor predeterminado button evita envíos accidentales.
- Primary y secondary utilizan sus acciones semánticas. Outline y ghost utilizan texto/superficies; danger utiliza el par suave `error.text`/`error.background` y refuerza el borde durante hover/active. No se derivan colores destructivos arbitrarios.

La apariencia utiliza los tokens existentes, sin component tokens adicionales ni cambios de contratos de Foundations. Personalizar colores/estados, fontFamily, typography.roles.label, fontSize.sm/lg, radius.md, spacing, sizing, borderWidth y motion mediante createTheme. Verificar contraste de los themes personalizados, incluyendo interacciones y superficie anfitriona de outline/ghost.

## Card

`Card` is a presentational, composable container. It defaults to `variant="outline"`, `padding="md"` and `fullWidth`; it does not add a role, focus target, pointer cursor or keyboard behavior. Use native controls inside it for actions.

```tsx
import { Button, Card } from '@fedesanlabs/ui';

<Card variant="elevated">
  <Card.Header>
    <Card.Title as="h2">Account</Card.Title>
    <Card.Description>Manage your preferences.</Card.Description>
  </Card.Header>
  <Card.Content>Custom content</Card.Content>
  <Card.Footer align="end">
    <Button>Save</Button>
  </Card.Footer>
</Card>;
```

`Card.Header`, `Card.Title`, `Card.Description`, `Card.Content` and `Card.Footer` are optional and are also exported individually. `Card` controls its outer padding and section gap; the sections do not add a second general padding. Title is an `h3` by default and only accepts `h2`–`h6` or `span` through `as`, so heading hierarchy remains explicit. Variants use `surface`, `surfaceMuted`, `surfaceElevated`, border, radius and shadow tokens already present in the active theme; no Card-specific tokens or dependencies were added.

## Badge

`Badge` es una etiqueta visual compacta sobre un `<span>` nativo. Exporta `Badge`, `BadgeProps`, `BadgeColor`, `BadgeVariant` y `BadgeSize`; sus defaults son `color="neutral"`, `variant="soft"`, `size="md"` y `dot={false}`.

```tsx
import { Badge } from '@fedesanlabs/ui';

<Badge color="success" dot>Completado</Badge>
<Badge color="warning" variant="outline">Requiere revisión</Badge>
<Badge color="info" variant="solid" startIcon={<InfoIcon />}>Novedad</Badge>
```

Los colores disponibles son `neutral`, `primary`, `secondary`, `success`, `warning`, `error` e `info`; las variantes separan intención de énfasis (`soft`, `solid`, `outline`). No tiene rol, foco, cursor ni comportamiento interactivo. Los iconos y el dot son decorativos, y `startIcon` tiene precedencia visual sobre `dot`; usar el texto para expresar el estado. Usa las superficies, feedback, bordes, tipografía, spacing, radio y `feedback.onMain` del theme activo. `radius.full` define la apariencia pill y puede personalizarse con `createTheme`; no se añadieron component tokens.

## InputField

Campo completo con label opcional, input nativo, iconos decorativos, ayuda y error. Exporta `InputField`, `InputFieldProps`, `InputFieldSize`, `InputFieldVariant` e `InputFieldType`. Usar dentro de `UIProvider`, como Button.

```tsx
import { useRef, useState } from 'react';
import { Button, InputField, UIProvider } from '@fedesanlabs/ui';

export function Example({ emailError }: { emailError?: string }) {
  const [name, setName] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);
  return (
    <UIProvider>
      <form onSubmit={(event) => event.preventDefault()}>
        <InputField
          label="Nombre"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <InputField
          ref={emailRef}
          label="Correo electrónico"
          type="email"
          name="email"
          autoComplete="email"
          defaultValue=""
          helperText="Ingresá un correo de contacto."
          errorMessage={emailError}
        />
        <Button type="submit">Enviar</Button>
      </form>
    </UIProvider>
  );
}
```

El ejemplo combina un valor controlado con otro no controlado; la aplicación procesa el formulario y decide cuándo validar. InputField conserva el contrato nativo de onChange y no transforma el texto, ni mantiene una copia de value. Los props de registro de una librería de formularios (`ref`, `name`, `onChange`, `onBlur`) llegan al input sin instalar ni depender de esa librería.

Defaults: `type="text"`, `variant="outline"`, `size="md"`, `fullWidth={true}`; disabled/readOnly/required/error son false. No hay value, textos, etiquetas ni iconos predeterminados. Tipos soportados: text, email, password, number, tel, url y search. Variantes: outline y filled. Tamaños: sm/md/lg, con la misma tipografía, padding vertical y altura mínima de Button; el input crece con la tipografía. No se incluyen controles propios para limpiar contenido o mostrar contraseñas.

- `label` se asocia con id mediante htmlFor. Se conserva el id del consumidor o se genera uno estable con useId. required muestra un asterisco decorativo y mantiene el atributo HTML. Sin label, proporcionar aria-label o aria-labelledby; placeholder no sustituye un nombre accesible.
- `error`, un errorMessage no vacío o aria-invalid positivo activan el aspecto inválido. Se conservan los tokens grammar/spelling; false no anula un error explícito y se resuelve a true en ese caso. No se generan errores desde required, pattern, min/max u otras restricciones: el navegador conserva su validación nativa y la aplicación decide cuándo mostrar mensajes.
- errorMessage tiene prioridad sobre helperText. Si sólo existe error, la ayuda permanece. Se combinan aria-describedby externo e interno sin duplicados; sólo se referencian textos internos presentes. Un símbolo decorativo aporta una señal de error adicional al color, incluso sin mensaje.
- Los mensajes no incluyen role=alert ni aria-live por defecto. Para validación dinámica, elegir en la aplicación un resumen, gestión de foco o una región live apropiada; evitar anunciar cada pulsación o duplicar el mismo error en varias regiones.
- Disabled domina fondo, texto y borde del control y conserva la semántica de invalidez. Error domina el borde de readOnly. Foco mantiene un contorno independiente sobre error/readOnly y no cambia las dimensiones. ReadOnly conserva foco, selección y FormData y se distingue por fondo y borde discontinuo; no equivale a disabled.
- startIcon/endIcon son ReactNode decorativos, inertes y excluidos del nombre accesible; no se clonan. Los slots sólo existen si hay contenido. Adornos interactivos requieren una futura API específica.
- `className`, `style`, eventos, atributos HTML y la ref se aplican al input nativo. fullWidth afecta al campo completo, incluida etiqueta y soporte. El componente permite flex/grid, textos de soporte multilínea y contenedores estrechos. La anchura debe dejar espacio para padding e iconos.

Usa tokens existentes de superficies, texto/placeholder, bordes, error, foco, disabled, tipografía, spacing, sizing, radius y motion. No se añadieron component tokens ni se modificaron Foundations o Button. Los themes personalizados deben validar también el contraste del placeholder y los estados combinados. La apariencia sigue al provider; no consulta las preferencias del sistema por su cuenta.

## Theming y apariencia

- `ThemeDefinition`: tokens compartidos y variantes `light`/`dark` completas. `createTheme()` devuelve esta definición.
- `Theme`: objeto resuelto que recibe styled-components, con los tokens compartidos, colores/sombras del modo y `mode: 'light' | 'dark'`.
- `ThemeOverrides`: personalización parcial profunda; claves conocidas y tipos estrictos. `undefined` conserva el valor base. No hay arrays en el contrato; arrays, tipos incorrectos y claves desconocidas recibidas desde JavaScript se ignoran. No se mutan los argumentos ni se comparten objetos con el resultado.
- La precedencia es defaults → overrides compartidos → variante semántica activa con sus overrides. Los tokens compartidos existen una sola vez y se aplican a ambos modos; colores y sombras son específicos de cada variante. No se infieren colores hover, active o de contraste al cambiar primary.
- `typography.roles` tiene valores completos e independientes. Cambiar una escala no recalcula los roles: personalizar también los roles que deban cambiar. Las aplicaciones cargan sus fuentes.

`mode` controla el provider y tiene prioridad sobre todo lo demás. Sin `mode`, la selección de `setMode` tiene prioridad sobre la preferencia persistida válida y luego `defaultMode` (inicial; por defecto `system`). En modo controlado `setMode` sólo solicita el cambio con `onModeChange`; la aplicación debe actualizar `mode`. En modo no controlado actualiza estado y notifica el callback. Los cambios del sistema afectan `resolvedMode` cuando la selección es `system`, sin cambiar esa selección ni emitir `onModeChange`.

La persistencia está deshabilitada por defecto. `persistMode` requiere `storageKey` propia de cada aplicación y persiste la selección (`system` incluido). En modo controlado sólo se escribe si se habilita explícitamente `persistMode`; no se recupera la selección del almacenamiento. Valores inválidos o almacenamiento bloqueado no impiden el renderizado. Una selección local tiene prioridad sobre cambios posteriores de storage; no se promete sincronización global entre múltiples providers.

`globalStyles` es `true` por defecto. Deshabilitarlo cuando el host administra el documento, en providers anidados o en previews embebidos. Incluye `color-scheme`, foco visible y reducción de movimiento; no elimina los outlines nativos ni los estilos semánticos. También se exporta `GlobalStyles` para aplicarlo explícitamente dentro del provider.

SSR no accede a APIs del navegador: `system` resuelve inicialmente a `light`, y la preferencia persistida se lee al hidratar. Puede existir un cambio visual después de hidratar; para evitarlo, usar `mode` controlado según información disponible en el servidor y recolectar los estilos con `ServerStyleSheet` de styled-components. No se incluye un script de inicialización en el HTML.

## Tokens y accesibilidad

Primitivos: paletas, tipografía y escalas. Semánticos: acciones, superficies, texto, bordes, foco y feedback, con sombras específicas por modo. Los futuros component tokens se incorporarán cuando exista un contrato real de componente.

Las pruebas verifican texto normal >= 4.5:1, acciones en todos sus estados >= 4.5:1 y foco/bordes/feedback gráfico >= 3:1 sobre las superficies documentadas del theme predeterminado. No validan cualquier combinación posible de tokens ni sustituyen una revisión de cada componente. Texto y bordes deshabilitados están excluidos del requisito de contraste para controles inactivos. Ver [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

Los themes personalizados deben verificar nuevamente contraste, estados y foco. Los tamaños visuales de controles no garantizan un área táctil suficiente: usar `sizing.touchTarget` (44 px a raíz de 16 px) como referencia móvil. Las unidades rem permiten acompañar las preferencias tipográficas.

## API pública y documentación

Funciones y valores: `Button`, `InputField`, `Card`, `Badge`, `UIProvider`, `useColorMode`, `createTheme`, `defaultTheme`, `GlobalStyles`, `primitiveTokens`, `lightTokens`, `darkTokens`.

Tipos: `ButtonProps`, `ButtonVariant`, `ButtonSize`, `InputFieldProps`, `InputFieldSize`, `InputFieldVariant`, `InputFieldType`, `BadgeProps`, `BadgeColor`, `BadgeVariant`, `BadgeSize`, `Theme`, `ThemeDefinition`, `ThemeOverrides`, `UIProviderProps`, `ColorMode`, `ResolvedColorMode`, `ColorModeContextValue`, `PrimitiveTokens`, `SemanticTokens`, `SharedTokens`, contratos de cada categoría de tokens, `TypographyRole`, `FeedbackTokens` y `DeepPartial`.

La ampliación de `DefaultTheme` se distribuye y se carga desde la entrada pública. No es necesario configurar el ThemeProvider interno. Las rutas internas están bloqueadas por `exports`.

Storybook contiene Introduction, Colors, Typography, Spacing, Sizing, Border Radius, Border Width, Shadows, Breakpoints, Motion, Z-Index y Theming. Los selectores globales muestran Fedesan UI, Atelier y Editorial, con light/dark/system, sin persistencia. Las muestras y themes ficticios viven sólo en `.storybook/`.

`Components/Button` agrega Autodocs y diez stories: Playground, Variants, Sizes, With Icons, Loading, Disabled, Full Width, Form Actions, Long Content y Accessibility. Playground permite editar las props y registrar onClick; Form Actions y Accessibility incluyen pruebas de interacción. Se reutilizan las toolbars y el provider global.

`Components/InputField` agrega Autodocs y 17 stories: Playground, Variants, Sizes (alineación con Button), Types, With Label, With Helper Text, Required, Error, Disabled, Read Only, With Icons, Controlled, Uncontrolled, Full Width, Form Example, Long Content y Accessibility. El formulario de demostración valida externamente al enviar y no autentica ni envía datos. Controlled, Uncontrolled, Form Example y Accessibility incluyen pruebas de interacción.

`Components/Badge` agrega Autodocs y stories para Playground, colores, variantes, matriz de 21 combinaciones, tamaños, iconos, dot, Card, contenido inline y largo, y accesibilidad. Cambiar Theme y Appearance desde la toolbar permite revisar sus tokens en light, dark y system.

Detalles de implementación y limitaciones: [ARCHITECTURE.md](./ARCHITECTURE.md). Reglas para futuras contribuciones: [AGENTS.md](./AGENTS.md).
