# Fedesan UI

Librería React de Fedesan Labs: componentes y comportamientos compartidos, con identidad visual configurable por aplicación. Paquete ESM `@fedesanlabs/ui`, independiente del dominio, backend, router y autenticación.

**Estado: Etapa 1 — Foundations.** Incluye tokens, themes light/dark, `UIProvider`, `useColorMode`, estilos globales opcionales y documentación visual. Los componentes UI, Radix, Lucide, publicación en GitHub Packages y despliegue de Storybook en `ui.fedesan.com` quedan para etapas posteriores. No se publicó este paquete.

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
import { UIProvider, createTheme, useColorMode } from '@fedesanlabs/ui';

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
      <button onClick={() => setMode('light')}>Claro</button>
      <button onClick={() => setMode('dark')}>Oscuro</button>
      <button onClick={() => setMode('system')}>Sistema</button>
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

Los botones nativos del ejemplo pertenecen a la aplicación; la librería todavía no implementa componentes UI. También funciona simplemente `<UIProvider><Application /></UIProvider>`.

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

Funciones y valores: `UIProvider`, `useColorMode`, `createTheme`, `defaultTheme`, `GlobalStyles`, `primitiveTokens`, `lightTokens`, `darkTokens`.

Tipos: `Theme`, `ThemeDefinition`, `ThemeOverrides`, `UIProviderProps`, `ColorMode`, `ResolvedColorMode`, `ColorModeContextValue`, `PrimitiveTokens`, `SemanticTokens`, `SharedTokens`, contratos de cada categoría de tokens, `TypographyRole`, `FeedbackTokens` y `DeepPartial`.

La ampliación de `DefaultTheme` se distribuye y se carga desde la entrada pública. No es necesario configurar el ThemeProvider interno. Las rutas internas están bloqueadas por `exports`.

Storybook contiene Introduction, Colors, Typography, Spacing, Sizing, Border Radius, Border Width, Shadows, Breakpoints, Motion, Z-Index y Theming. Los selectores globales muestran Fedesan UI, Atelier y Editorial, con light/dark/system, sin persistencia. Las muestras y themes ficticios viven sólo en `.storybook/`.

Detalles de implementación y limitaciones: [ARCHITECTURE.md](./ARCHITECTURE.md). Reglas para futuras contribuciones: [AGENTS.md](./AGENTS.md).
