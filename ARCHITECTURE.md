# Arquitectura de Fedesan UI

## Alcance y responsabilidades

Fedesan UI comparte presentación y comportamiento entre aplicaciones, sin conocer sus dominios. Foundations no incluye componentes UI, servicios, router, autenticación ni estado de negocio. La identidad por defecto es neutral. La primera aplicación consumidora no define los defaults de esta librería.

```text
src/
  foundations/
    tokens/primitives/    # Valores base y escalas
    tokens/semantic/      # Roles light/dark y elevación
    GlobalStyles.ts      # Documento, foco y movimiento
  components/Button/     # Contratos, comportamiento, estilos y tests del primer componente
  components/InputField/ # Campo nativo, contratos, estilos y pruebas
  components/Badge/      # Etiqueta visual no interactiva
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

Button es el primer componente y aplica estos contratos: tokens semánticos, composición, API accesible y stories de estados/modos. Los siguientes componentes deben partir de esta referencia adaptándola a sus necesidades. Evaluar Radix o Lucide sólo cuando un componente concreto lo necesite. No introducir aún políticas de despliegue, pipelines de publicación ni lógica de aplicaciones.

## Etiquetas visuales: Badge

`Badge` separa contratos, composición, estilos y pruebas, y se documenta en `.storybook/Badge.stories.tsx`. Su raíz es un `span` con ref-as-prop de React 19; conserva atributos nativos, pero no agrega roles ARIA, foco, cursor, live regions ni interacción. `color` expresa la intención (`neutral`, acciones primarias/secundarias o feedback) y `variant` el énfasis (`soft`, `solid`, `outline`), sin estados de negocio. Los slots de icono y dot son decorativos e inertes; startIcon sustituye visualmente al dot para no duplicar señales.

No se añadió una sección de component tokens: radius.full, borderWidth, spacing y roles tipográficos ya cubren su composición. La variante solid necesita un color de contenido contrastable sobre la superficie `main`; por eso `FeedbackTokens` incorpora `onMain`, definido en cada modo y validado a AA junto con los pares existentes. Los themes personalizados que alteren `main` deben actualizar también `onMain` y verificar su contraste.

## Referencia de implementación: Button

`src/components/Button/` separa Button.types.ts (contratos), Button.tsx (composición y comportamiento), Button.styles.ts (estilos y mapas visuales), Button.test.tsx (comportamiento observable) e index.ts (exports explícitos). `src/components/index.ts` y `src/index.ts` exponen únicamente Button y ButtonProps/ButtonVariant/ButtonSize. Las stories se mantienen en `.storybook/Button.stories.tsx` por la convención de documentación de este repositorio. Esta organización no impone que componentes más complejos tengan exactamente los mismos archivos.

ButtonProps extiende ComponentPropsWithRef<'button'> para conservar atributos nativos y el mecanismo ref-as-prop de React 19, cuyo rango ya soporta el paquete. La ref llega al HTMLButtonElement sin handles adicionales. El tipo predeterminado es button; submit/reset son explícitos. No hay API polimórfica y se fija el elemento nativo incluso ante una prop as de un consumidor sin tipado. La activación y el teclado pertenecen al navegador: no se duplican sus eventos manualmente.

Los estilos reciben transient props $variant, $size, $fullWidth y $loading. Las props públicas se consumen antes de propagar los atributos HTML. Disabled utiliza el atributo nativo y colores de fondo, texto y borde deshabilitados; loading también deshabilita, establece aria-busy y conserva la variante. El indicador CSS interno usa currentColor y tokens de motion, sin componente Spinner público ni dependencias de iconos. Con movimiento reducido su animación se detiene, aunque globalStyles sea false.

Los iconos son ReactNode decorativos en slots inertes y aria-hidden. No se clonan ni modifican los elementos del consumidor. Loading reemplaza startIcon y conserva endIcon. El texto aparece una sola vez: no se duplican children para medirlos, evitando IDs, estados o efectos duplicados. Un indicador sin startIcon se posiciona en el padding reservado permanentemente; así cambia el estado de carga sin alterar el tamaño si el contenido no cambia. Si loadingText cambia la longitud, el tamaño puede cambiar de forma natural. No se garantiza el anuncio de resultados mediante aria-busy: las aplicaciones deben proporcionar mensajes de estado cuando corresponda.

Tokens utilizados: acciones primary/secondary y sus estados; textPrimary, surfaceMuted, border/borderStrong para outline/ghost; error.text/background/border para danger; disabledBackground, textDisabled y borderDisabled; focusRing; typography.fontFamily/fontSize/roles.label; spacing; sizing.control/icon/touchTarget; radius.md/full; borderWidth.thin/medium y motion.defaultTransition/duration/easing. Danger usa un par semántico suave que ya tiene contraste verificado y refuerza su borde en hover/active con box-shadow inset; no deduce onError o estados de color inexistentes. Hover se limita a dispositivos que lo soportan y botones habilitados. Active y focus-visible tienen reglas propias.

No se añadieron component tokens: los roles semánticos y escalas existentes bastan y no hay una necesidad demostrada de duplicar todos sus valores en components.button. Los tamaños toman el máximo de sizing.control[size] y sizing.touchTarget como altura mínima; con defaults sm/md parten de 44 px y lg de 48 px, y el padding/contenido pueden hacerlos crecer. Espaciado, tipografía e iconos distinguen los tamaños. El ancho máximo sigue al contenedor, el texto puede dividirse y fullWidth funciona en flex/grid. Los contenedores extremadamente estrechos deben dejar espacio físico para padding e iconos; no se reduce el área táctil para forzar su encaje.

Foundations no cambia sus contratos, valores ni resolución de themes. Sólo se amplió tsconfig.build.json para incluir components y se omitieron las declaraciones privadas .styles.d.ts, que no son referenciadas por la API generada. El verificador externo comprueba Button y sus contratos, rechaza props polimórficas/variantes inválidas, renderiza loading en SSR y comprueba su consumo mediante Vite.

Las pruebas unitarias comprueban contenido, atributos, teclado, eventos, formularios, loading, iconos, referencias, ausencia de props internas y aplicación/cambio de tokens en light y dark. No afirman verificar layout o contraste mediante jsdom. Storybook contiene Autodocs y los diez escenarios solicitados; Form Actions y Accessibility tienen funciones play de interacción. El navegador real valida las condiciones visuales y las preferencias de apariencia/movimiento cuando las herramientas del entorno están disponibles. Las limitaciones de SSR y almacenamiento de Foundations siguen vigentes.

## Campos de formulario: InputField

InputField sigue la estructura de Button: contratos, composición, estilos, pruebas y exportaciones separados; documentación sólo en `.storybook/InputField.stories.tsx`. No se modificaron Button ni los contratos/valores de Foundations. No se añadieron dependencias o component tokens: los roles de superficies, texto, bordes, foco, error y disabled, junto con las escalas existentes, cubren esta implementación.

InputFieldProps extiende Omit<ComponentPropsWithRef<'input'>, 'size' | 'type'>. Size es visual y type está limitado a text/email/password/number/tel/url/search. La ref y todos los atributos nativos, incluyendo className/style, llegan al input. FullWidth controla el campo completo, no únicamente el control. No hay API polimórfica. El componente no copia value ni interpreta onChange: propaga value/defaultValue y eventos tal como los proporciona el consumidor, incluida composición IME. Así permite registro externo por name/ref/onChange/onBlur sin una integración específica ni dependencia de React Hook Form.

Se utiliza useId incondicionalmente para un id de input predeterminado y un id de soporte independiente del id explícito. Label usa htmlFor. Sólo se renderizan etiqueta, iconos y texto cuando existen. Required conserva el atributo HTML y añade un asterisco aria-hidden. El texto de soporte usa un único identificador estable al cambiar entre ayuda y error. Aria-describedby mantiene primero las referencias externas y después la interna, sin duplicados ni referencias internas ausentes. No se generan mensajes de validación ni se interpreta la validez nativa durante el renderizado.

Error se activa por error=true, errorMessage no vacío o aria-invalid true/grammar/spelling. Un token externo grammar/spelling se conserva. Si el consumidor marca error pero pasa aria-invalid=false, se resuelve a true para no contradecir el mensaje/aspecto inválido. Sin error, false explícito se conserva y undefined se omite. ErrorMessage sustituye helperText; error sin mensaje conserva la ayuda. Un símbolo decorativo añade una señal no basada sólo en color. Si la aplicación comunica un error externamente, puede usar error y aria-describedby sin mensaje interno.

Precedencia visual: disabled domina fondo/texto/borde del control, pero no borra el estado ARIA o el mensaje. Error domina el borde de readOnly; readOnly usa fondo muted y borde discontinuo y conserva foco, selección y pertenencia a FormData. Focus-within coloca un contorno independiente del borde, incluso con error/readOnly; el grosor del borde no cambia. El outline del input se sustituye por el del contenedor, con contraste/tokens equivalentes a Button y sin depender de GlobalStyles. Hover sólo afecta controles habilitados y dispositivos con hover. Reduced-motion desactiva la transición con el token instant.

Outline usa surface y filled usa surfaceMuted; ambos conservan un borde perceptible. Texto y placeholder usan textPrimary y textMuted respectivamente; placeholder tiene opacity=1. El control usa la misma fontSize/roles.label, padding vertical y mínimo max(sizing.control[size], sizing.touchTarget) de Button, manteniendo alineación por tamaño sin altura fija. Los iconos usan sizing.icon y espacios del theme; son inertes, aria-hidden y no se clonan. Min-inline-size:0, input flexible y soporte con overflow-wrap permiten layouts estrechos. FullWidth=false utiliza fit-content para conservar ancho intrínseco también dentro de Grid, sin introducir un ancho fijo. Los contenidos de un input siguen siendo de una sola línea, con selección/desplazamiento nativos; no se convierten en textarea.

Validación y anuncios pertenecen a la aplicación. Los mensajes no son regiones live automáticas para evitar anunciar cada edición o duplicar una descripción. Tras validar, el host puede enfocar el primer campo, mostrar un resumen o usar una región live según su flujo. El formulario ficticio de Storybook ejemplifica esto con restricciones HTML leídas al enviar, errores explícitos y un resumen de estado, sin servicios ni autenticación.

No se extrae aún FormField, Label ni una primitiva pública: con un único campo no hay evidencia suficiente para fijar una abstracción compartida. PasswordField/Textarea/Select podrán reutilizar en el futuro decisiones de asociación, mensajes, tamaños y precedencia; primero se deberá confirmar qué responsabilidades son realmente comunes. Las pruebas incluyen comportamiento nativo, valores, FormData, registro externo, ARIA, tokens, SSR e hidratación; las comprobaciones de layout/contraste corresponden al navegador.

## Contenedores compuestos: Card

`Card` es un contenedor de presentación compuesto, no una abstracción de interacción. Su raíz permanece como `div`: no añade role, tabIndex, cursor, foco ni comportamiento de teclado. Las acciones pertenecen a controles nativos colocados por el consumidor.

`Card.Header`, `Card.Title`, `Card.Description`, `Card.Content` y `Card.Footer` son opcionales, tienen contratos nativos y se exportan también de forma individual. Se adjuntan a `Card` con `Object.assign` solamente para ofrecer una API de composición; no usan Context porque no comparten estado. El título es `h3` de forma predeterminada y restringe `as` a `h2`–`h6` y `span`, manteniendo explícita la jerarquía semántica sin convertir el componente en una API polimórfica general.

La raíz controla el padding y el espacio entre secciones, para que Header, Content y Footer no acumulen padding general. `padding="none"` permite una composición sin espaciado exterior. Footer usa flex con wrap, gap de tokens y una alineación lógica (`start`, `center`, `end` o `between`) para conservar contenido de cualquier tipo en contenedores estrechos. `fullWidth` ocupa el ancho disponible; el modo intrínseco no impone un ancho o altura fija ni recorta desbordamientos.

No se añadieron component tokens ni se modificaron Foundations: outline usa surface y border, filled usa surfaceMuted y elevated usa surfaceElevated con shadow md. Radio, ancho de borde, spacing, tipografía y texto secundario proceden de los tokens resueltos del theme activo, en ambos modos. Las stories de Card documentan las variantes, padding, composición, acciones, formulario, estadísticas, contenido multimedia, anidamiento, grid, ancho, contenido extenso y accesibilidad.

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

## Resultado de validación de Button

Validado el 19 de diciembre de 2026 con las mismas versiones de Foundations, sin agregar dependencias ni modificar sus contratos de tokens o themes.

| Verificación                  | Resultado                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| TypeScript, ESLint y Prettier | Correctos, sin errores ni warnings de lint                                                                               |
| Suite completa de Vitest      | 76 pruebas en 6 archivos: las 43 de Foundations y 33 de Button                                                           |
| Build de librería             | Correcto: ESM, declaraciones de Button/contratos y source map                                                            |
| Build de Storybook            | Correcto: diez stories y Autodocs; persiste el aviso previo de chunks grandes                                            |
| Inspección del paquete        | 22 archivos, sin stories/tests/demos ni declaraciones de estilos privados                                                |
| Consumidor externo offline    | Tipos sin skipLibCheck, rechazo de props inválidas, Button en SSR, imports ESM, peers compartidos y build Vite correctos |

En Chrome headless se ejecutaron las diez stories con los tres themes en light y dark: 60 combinaciones sin errores JavaScript ni infracciones automáticas de axe WCAG A/AA dentro de las muestras. Las funciones play de Form Actions y Accessibility se completaron. También se comprobaron feedback hover/active de las cinco variantes en ambos modos, foco visible con Tab, indicador sin animación con movimiento reducido, dimensiones estables al activar loading sin modificar texto/iconos, cambio dinámico de system y carga de Autodocs. Las diez stories se revisaron a 320 y 375 px sin desbordamiento horizontal del documento. Se inspeccionó visualmente una captura de Variants en light. Se reutilizaron las herramientas de navegador instaladas, sin agregarlas al manifiesto ni a la distribución.

Estas comprobaciones no sustituyen una revisión completa con lectores de pantalla ni certifican contraste de themes personalizados o superficies arbitrarias. Un loadingText diferente puede modificar dimensiones. No hay otras limitaciones del entorno pendientes para las validaciones solicitadas. No se realizaron commits, pushes ni publicaciones.

## Resultado de validación de InputField

Validado el 19 de diciembre de 2026 con las versiones existentes. No se modificaron Button ni Foundations y no se incorporaron paquetes.

| Verificación                 | Resultado                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript, ESLint y formato | Correctos                                                                                                                       |
| Vitest                       | 117 pruebas en 9 archivos: 76 existentes y 41 nuevas                                                                            |
| Build de librería            | ESM, declaraciones públicas de InputField y source map correctos                                                                |
| Build de Storybook           | 17 stories y Autodocs; continúa el aviso previo de chunks grandes                                                               |
| Paquete                      | 25 archivos, sin stories/tests/demos ni declaraciones privadas de estilos                                                       |
| Consumidor externo           | Instalación offline, tipos sin skipLibCheck, SSR con etiquetas y errores, imports ESM, peers compartidos y build Vite correctos |
| SSR e hidratación            | Identificadores de input/soporte asociados y estables, sin APIs de navegador en servidor ni errores recuperables de hidratación |

Chrome headless comprobó las 17 stories con tres themes en light/dark (102 combinaciones), sin errores JavaScript ni infracciones automáticas de axe A/AA. Se volvieron a comprobar las seis combinaciones de Full Width después de verificar su ancho intrínseco en Grid. Se ejecutaron las funciones play de Controlled, Uncontrolled, Form Example y Accessibility. Se comprobaron foco, error con foco, readOnly con selección y foco, movimiento reducido, cambios del sistema y carga de Autodocs. Las 17 stories no desbordan horizontalmente a 320/375 px. Con Fedesan y Editorial los controles y Button midieron respectivamente 44/44/56 px en sm/md/lg; enfocar no cambió sus dimensiones. Se inspeccionaron capturas de alineación en light y contenido largo en dark móvil. Se reutilizaron herramientas de navegador del entorno, sin incorporarlas a las dependencias del proyecto.

No se realizó una auditoría completa con lectores de pantalla ni se certifica cualquier theme o tamaño de contenedor arbitrario. La aplicación conserva la responsabilidad de validación, anuncios dinámicos y procesamiento del formulario. No se implementaron controles de contraseña/limpieza, FormField o Label públicos ni otros componentes fuera de alcance. No se realizaron commits, pushes ni publicaciones.
