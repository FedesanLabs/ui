# Arquitectura de Fedesan UI

## Alcance y responsabilidades

Fedesan UI comparte presentación y comportamiento entre aplicaciones, sin conocer sus dominios. Foundations no incluye componentes UI, servicios, router, autenticación ni estado de negocio. La identidad por defecto es neutral. La primera aplicación consumidora no define los defaults de esta librería.

```text
src/
  foundations/
    tokens/primitives/    # Valores base y escalas
    tokens/semantic/      # Roles light/dark y elevación
    GlobalStyles.ts      # Documento, foco y movimiento
  theme/
    types/               # Contratos explícitos y readonly
    defaults/            # Definición neutral completa
    createTheme.ts       # Personalizaciones profundas
    styled.ts            # Ampliación distribuible de DefaultTheme
  providers/UIProvider/  # Apariencia y ThemeProvider interno
  hooks/                 # Acceso público al contexto
  utils/                 # Merge interno limitado al contrato
  index.ts               # Entrada pública explícita
.storybook/              # Decorator, toolbars, muestras y themes ficticios
tests/                   # Setup, contraste y SSR; otros tests junto al código
scripts/verify-package.mjs # Consumidor externo del tarball
```

Se conserva Vite Library Mode del repositorio y sus peers externalizados. Se reemplazó la referencia a `tsconfig.app.json` eliminado por una configuración estricta común. No se inicializó un proyecto nuevo ni se actualizaron versiones mayores. El HTML y recursos públicos del template de aplicación no se necesitan para Library Mode; `copyPublicDir: false` evita distribuirlos.

## Tokens y contratos

`PrimitiveTokens` contiene paletas y escalas reutilizables. `SemanticTokens` contiene colores intencionales y sombras por modo. El feedback agrupa main, text, background y border; los componentes deben usar esos pares coherentemente. Las categorías compartidas incluyen tipografía, spacing, sizing, radius, borderWidth, breakpoints, motion y zIndex.

`ThemeDefinition` = tokens compartidos + `light` + `dark`. `Theme` = compartidos + variante semántica resuelta + modo resuelto. Los dos contratos están completos y son readonly. `ThemeOverrides` es un partial profundo de la definición; no obliga a los futuros componentes a manejar valores faltantes.

Se evita un contenedor vacío para component tokens: cuando existan componentes se podrá añadir una sección tipada al contrato y los defaults, sin cambiar la estructura general del merge ni del provider. No se crean directorios reservados a funcionalidades futuras.

Los roles tipográficos guardan valores completos; no existe un sistema reactivo de referencias entre tokens. Una personalización de `fontSize.md` no modifica automáticamente `roles.body.fontSize`. Lo mismo se aplica a colores de acción, foco y estados: el consumidor define los tokens relacionados y verifica su contraste.

## Combinación y resolución

`createTheme` recorre sólo las claves propias conocidas del objeto base. Acepta únicamente objetos planos como patches, comprueba el tipo de cada valor y clona todos los niveles. Ignora undefined y claves desconocidas, incluidas `__proto__`, `prototype` y `constructor` porque no forman parte del esquema. No comparte referencias con los overrides ni con la definición base y no incorpora una dependencia de merge.

No hay arrays en el contrato. La política para entradas JavaScript que contienen arrays es ignorarlos y conservar el objeto o valor predeterminado. Si se incorporan arrays legítimos en el futuro, se deberá añadir una política explícita de reemplazo y pruebas antes de ampliar el contrato. Objetos con ciclos o getters de fuentes externas no son una entrada soportada: esta es una API de configuración tipada, no un parser de contenido no confiable.

Precedencia:

1. La definición predeterminada proporciona todos los valores.
2. Los overrides compartidos reemplazan sus respectivos tokens en ambos modos.
3. Los overrides `light` y `dark` reemplazan los semánticos de esa variante.
4. El provider combina los compartidos con los semánticos del modo activo.

La separación por categorías evita colisiones: typography/radius/etc. son compartidos y colors/shadows son específicos de modo. No se admiten claves compartidas dentro de light/dark.

```tsx
import { UIProvider, createTheme } from '@fedesanlabs/ui';

const theme = createTheme({
  radius: { md: '12px' },
  light: {
    colors: {
      primary: '#5b21b6',
      onPrimary: '#ffffff',
      primaryHover: '#4c1d95',
      primaryActive: '#3b0764',
    },
  },
  dark: {
    colors: {
      primary: '#c4b5fd',
      onPrimary: '#2e1065',
      primaryHover: '#ddd6fe',
      primaryActive: '#ede9fe',
    },
  },
});

export function Root({ children }: { children: React.ReactNode }) {
  return <UIProvider theme={theme}>{children}</UIProvider>;
}
```

## Apariencia y persistencia

`UIProvider` es el único propietario del estado de apariencia. `useColorMode` sólo lee el contexto y lanza un error descriptivo fuera de él. `setMode` admite light/dark/system. El modo predeterminado es system.

`mode` controlado tiene prioridad absoluta; `setMode` llama a `onModeChange` sin cambiar el modo efectivo. Sin `mode`, se usa la selección local, luego el valor persistido válido y finalmente `defaultMode` inicial. No se recomienda cambiar entre uso controlado y no controlado durante la vida de un provider.

```tsx
const [mode, setMode] = useState<ColorMode>('system');
return (
  <UIProvider mode={mode} onModeChange={setMode}>
    {children}
  </UIProvider>
);
```

`useSyncExternalStore` conecta la preferencia del sistema mediante matchMedia y proporciona un snapshot SSR determinista. Sólo existe un listener de media cuando se selecciona system; se elimina al cambiar de selección o desmontar. `resolvedMode` cambia con el sistema; `mode` permanece system. Los callbacks comunican selección del consumidor, no cambios ambientales.

La persistencia es explícita mediante `persistMode` y exige una `storageKey` no vacía y propia de la aplicación. Se almacenan únicamente light/dark/system. El snapshot de storage no accede al navegador en SSR y usa lectura protegida con try/catch en cliente. La escritura ocurre en un efecto después de que el cliente está listo, evitando sobrescribir una preferencia durante la hidratación. En uso controlado no se recupera storage; sólo se escribe si el consumidor optó explícitamente por persistir. Los errores de almacenamiento son recuperables. No se persiste nada por defecto.

La suscripción de storage se limpia al desmontar. Una selección local conserva su prioridad; no se ofrece un administrador de preferencias compartido entre instancias. Para sincronizar varias raíces, usar `mode` controlado desde el host. Se memoizan la resolución del theme, el valor de contexto y el callback porque sus identidades afectan a los consumidores.

## Estilos, accesibilidad y SSR

`GlobalStyles` centraliza box-sizing, body, tipografía heredada en formularios, foco, color-scheme y movimiento reducido. No elimina estilos de encabezados, listas ni outlines nativos. Está habilitado por defecto y se puede desactivar con `globalStyles={false}`. Providers anidados deben evitar escribir estilos globales contradictorios; sólo el host del documento debe administrarlos.

Los colores neutros y feedback están probados en pares previstos, en ambos modos, con los umbrales de [WCAG 2.2](https://www.w3.org/TR/WCAG22/): texto normal 4.5:1 y contraste no textual 3:1. La verificación cubre texto primario/secundario/muted en las cuatro superficies, estados de acción, feedback, bordes y foco. No incluye texto deshabilitado ni combinaciones arbitrarias. Un componente accesible requiere además semántica, teclado, anuncios y manejo de foco, a verificar cuando se implemente.

Breakpoints usan min-width y los ejemplos se adaptan desde pantallas pequeñas. `sizing.control` define tamaño visual; `sizing.touchTarget` representa una referencia de 44 px a fuente raíz de 16 px, más amplia que el mínimo AA de 24 CSS px con excepciones. Los controles futuros deben decidir explícitamente su área táctil. No se descargan fuentes.

La importación y el renderizado servidor no requieren window/document/localStorage/matchMedia. El fallback de system es light; un modo explícito dark se respeta también en servidor. `useSyncExternalStore` conserva el snapshot de servidor durante la hidratación antes de aplicar la preferencia real. Puede aparecer un cambio visual inicial. El consumidor SSR debe recolectar estilos con ServerStyleSheet y, si dispone de una preferencia en el servidor, pasar un mode controlado consistente a ambos renders. No se añaden scripts inline, cookies ni integraciones con frameworks.

## Distribución y API

`src/index.ts` enumera exports públicos; no se exporta la utilidad de merge ni el contexto interno. `exports` sólo permite la entrada raíz. Vite externaliza React, React DOM, sus subpaths y styled-components, evitando instancias duplicadas. Son peers y también devDependencies para desarrollo. Los rangos corresponden a las versiones instaladas verificadas; no se declara soporte para React 18 sin probarlo.

`vite-plugin-dts` utiliza `tsconfig.build.json` para emitir únicamente declaraciones de la librería. Se conserva el import de `theme/styled` (`clearPureImport: false`): eliminarlo dejaría la ampliación de DefaultTheme fuera del grafo de tipos del consumidor. Se usa un archivo `.ts` para que el generador emita la declaración de la ampliación. Las declaraciones del merge y del contexto, sin referencias en la API generada, se excluyen del resultado. No se copia public/. El paquete incluye dist, metadata y README; no tests, stories, themes ficticios o configuraciones.

Storybook reutiliza React/Vite pero omite el plugin de declaraciones y el modo library en su build. Su decorator controla `UIProvider` con globals y propaga `onModeChange` a los controles de apariencia, sin persistencia. Las muestras leen los tokens reales; los valores específicos de las identidades ficticias sólo existen en `.storybook/`.

## Validación y evolución

Las pruebas de createTheme cubren defaults, overrides profundos, separación de modos, undefined, invariantes de no mutación e independencia de referencias. Las pruebas de provider/hook cubren modos, callbacks, storage, ausencia de matchMedia y limpieza. El entorno Node comprueba SSR real y CSS recolectado. Las pruebas de contraste calculan luminancia relativa de pares previstos.

`npm run verify:package` inspecciona un tarball real y lo instala offline en un proyecto temporal externo. Ejecuta TypeScript con skipLibCheck false, expectativas negativas de tipado, imports ESM, render servidor con peers compartidos y build de Vite. Requiere acceso a la caché npm; no publica. El resultado se elimina al terminar. `npm pack --dry-run --ignore-scripts` permite una inspección rápida después de compilar.

Antes de cerrar cambios: typecheck, lint, tests, formato, build de librería, build de Storybook e inspección/consumo del paquete. La cobertura es informativa, sin un porcentaje artificial como objetivo. Las pruebas unitarias no sustituyen revisión visual, teclado, lectores de pantalla y navegador real de los componentes futuros. Storybook incluye el addon a11y para esa revisión.

La Etapa 2 puede agregar los primeros componentes utilizando estos contratos: tokens semánticos, composición, API accesible y stories de estados/modos. Evaluar Radix o Lucide sólo cuando un componente concreto lo necesite. No introducir aún políticas de despliegue, pipelines de publicación ni lógica de aplicaciones.

## Resultado de validación de Foundations

Ejecutado el 19 de diciembre de 2026 en Windows, Node 22.18.0, React/React DOM 19.3.1, styled-components 6.7.0, TypeScript 6.0.3, Vite 8.4.4, Storybook 11.0.7 y Vitest 5.1.2. No se cambiaron estas versiones mayores.

| Verificación       | Resultado                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Typecheck          | Correcto, incluyendo stories y pruebas                                                                                     |
| ESLint             | Correcto, cero warnings                                                                                                    |
| Vitest             | 43 pruebas, 5 archivos, todos correctos                                                                                    |
| Prettier           | Correcto                                                                                                                   |
| Build de librería  | ESM, declaraciones y source map generados                                                                                  |
| Build de Storybook | Correcto; aviso de chunks mayores de 500 kB                                                                                |
| Paquete real       | 18 archivos; sin stories, tests, demos, recursos del template ni declaraciones de utilidades/contexto internos             |
| Consumidor externo | Instalación offline, TypeScript sin skipLibCheck, imports ESM, SSR, instancias de peers compartidas y build Vite correctos |
| Hidratación        | Fallback inicial consistente, preferencia persistida conservada y sin errores recuperables de React                        |

Además se ejecutó una comprobación puntual con Chrome headless y las herramientas Playwright/axe ya instaladas en el entorno inicial: las 12 stories en light/dark y Theming en las dos identidades alternativas (28 combinaciones) no produjeron errores JavaScript ni infracciones automáticas WCAG A/AA de axe dentro de las muestras. Las 12 páginas se comprobaron a 375 px sin desbordamiento del documento. También se comprobaron el cambio dinámico de system, el cambio solicitado por useColorMode en Storybook, foco visible con Tab y transición reducida con prefers-reduced-motion. Se inspeccionó visualmente una captura de Introduction. Esta comprobación no agrega Playwright a las dependencias del proyecto ni reemplaza una revisión manual completa o con lectores de pantalla.

El único aviso pendiente corresponde al tamaño de chunks de la documentación (incluye renderer y herramientas de accesibilidad); no corresponde al bundle de la librería. La persistencia SSR puede producir el cambio visual inicial descrito arriba. No se realizaron commits, pushes, publicaciones ni despliegues.
