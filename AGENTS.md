# Reglas para contribuir a Fedesan UI

## Alcance

- Librería React agnóstica del dominio. No introducir lógica de negocio, APIs, autenticación, router, Redux, RTK Query ni dependencias de aplicaciones consumidoras.
- Mantener separación de responsabilidades, composición, contratos explícitos, tipado estricto y API pública pequeña. Evitar abstracciones anticipadas y directorios vacíos.
- El estado actual incluye Foundations, Button e InputField. Implementar componentes adicionales sólo cuando la tarea los autorice expresamente.
- Conservar los cambios del usuario. No hacer commits, pushes, publicaciones ni despliegues sin autorización explícita.

## Código y dependencias

- Usar TypeScript estricto, imports de tipos, contratos readonly cuando corresponda y Prettier. No introducir any, assertions injustificadas ni silencios de lint/TypeScript para ocultar errores.
- Usar npm y mantener package-lock.json sincronizado. Revisar versiones efectivamente instaladas antes de usar APIs.
- No actualizar dependencias mayores ni añadir paquetes sin justificación técnica concreta. Radix y Lucide requieren una necesidad real de componente.
- React, React DOM y styled-components son peers y dependencias de desarrollo, externalizados del bundle. Probar antes de ampliar los rangos soportados.
- No incluir fuentes remotas, servicios externos ni recursos de marca del consumidor por defecto.

## Theming

- Los componentes futuros deben usar principalmente tokens semánticos; está prohibido hardcodear colores de marca o usar primitivas cuando exista el rol semántico equivalente.
- Mantener ThemeDefinition (compartidos + light/dark), Theme resuelto completo y ThemeOverrides parcial profundo diferenciados.
- Mantener createTheme sin mutaciones, sin referencias compartidas con sus inputs, con merge limitado a objetos y claves esperados. Undefined conserva defaults; los arrays no están soportados. Probar cualquier ampliación de esta política.
- No deducir automáticamente hover, active o colores onPrimary desde primary. Documentar los tokens relacionados y verificar contraste.
- Conservar la ampliación de DefaultTheme alcanzable desde dist/index.d.ts; probar desde un consumidor externo después de cambiar tipos/build.
- UIProvider encapsula styled-components y el estado de apariencia. useColorMode no debe duplicar ese estado. Respetar controlado/no controlado y persistencia explícita con clave por aplicación.
- No acceder a window, document, matchMedia o localStorage durante evaluación de módulos ni SSR. Mantener un fallback determinista e hidratación consistente.
- No exportar detalles internos automáticamente. Registrar y documentar cada export público en src/index.ts; no habilitar imports de src/ desde consumidores.

## Accesibilidad y documentación

- Verificar siempre light y dark, selección system, foco visible y prefers-reduced-motion.
- Diseñar mobile-first, con semántica HTML, teclado y áreas táctiles apropiadas. Los tamaños visuales no sustituyen áreas táctiles accesibles.
- Mantener contraste WCAG 2.2 AA en combinaciones previstas; los themes personalizados necesitan verificación propia. No usar sólo color para comunicar significado.
- No eliminar outlines o comportamientos nativos indiscriminadamente. Los estilos del documento deben poder deshabilitarse.
- Documentar foundations/componentes en Storybook con tokens reales, ejemplos, estados y ambos modos. Los themes ficticios y componentes de demostración viven exclusivamente en .storybook/.
- Actualizar README.md y ARCHITECTURE.md cuando cambien contratos, decisiones o limitaciones. Distinguir funcionalidades presentes y futuras.

## Convenciones de componentes

- Button es la referencia inicial: separar contratos públicos (.types.ts), comportamiento (.tsx), estilos (.styles.ts), pruebas (.test.tsx) y exports explícitos. Adaptar la estructura cuando un componente más complejo lo justifique.
- Las stories permanecen en .storybook/ y reutilizan el decorator y las toolbars globales, sin providers individuales innecesarios. Incluir Playground, casos relevantes, Autodocs y pruebas de interacción cuando ayuden a verificar comportamiento.
- Conservar atributos HTML nativos mediante los tipos de React, sin redefinirlos innecesariamente. En React 19 usar ref como prop para exponer el elemento adecuado; no sustituir semántica ni teclado nativos por handlers manuales.
- Consumir props específicas antes de propagar atributos al DOM y usar transient props para estilos internos. No exportar styled components, indicadores internos ni utilidades privadas.
- Priorizar tokens semánticos y escalas existentes. Introducir component tokens sólo ante una necesidad real de personalización no cubierta, documentando contratos y pruebas; no duplicar todos los tokens de Foundations por componente.
- Documentar interacción, disabled, loading, foco, movimiento reducido, nombre accesible e iconos decorativos. No duplicar árboles de children para reservar dimensiones ni modificar arbitrariamente iconos del consumidor.
- Button mantiene button nativo, type="button" por defecto, sin as/asChild. Estas restricciones específicas no se trasladan automáticamente a componentes con otras responsabilidades.
- Verificar visualmente light/dark, themes alternativos, interacción, texto largo y pantallas pequeñas en navegador cuando esté disponible. No afirmar que jsdom valida contraste o layout real.

## Convenciones de campos de formulario

- InputField es la referencia inicial para etiquetas, soporte y estados. Mantener inputs nativos, refs al elemento editable y atributos/eventos compatibles con registro externo; no añadir dependencias de gestores de formularios para integrar un contrato nativo.
- Propagar value/defaultValue sin una copia interna ni transformaciones implícitas. Conservar onChange de React, composición IME, restricciones HTML y comportamiento del navegador.
- Asociar label mediante htmlFor/id; generar IDs estables con useId, también para soporte. Combinar aria-describedby externo con las referencias internas existentes y sin duplicados. Placeholder no sustituye la etiqueta.
- La aplicación decide cuándo validar y mostrar errores. No generar validaciones de negocio ni regiones live por defecto. Documentar precedencia de mensajes/estados y resolver aria-invalid sin contradecir la apariencia.
- ReadOnly conserva foco, selección y FormData; disabled impide la interacción normal. Mantener el foco perceptible con error/readOnly y tamaños alineables con Button.
- No extraer todavía FormField o Label públicos; confirmar responsabilidades compartidas con más campos antes de fijar una abstracción. Los adornos interactivos requieren un contrato específico, no iconos decorativos convertidos en botones.

## Pruebas y cierre

- Priorizar pruebas de comportamiento; evitar snapshots extensivos y pruebas que sólo repitan detalles internos.
- Cambios de theming requieren pruebas de merge profundo, defaults, undefined, aislamiento y ausencia de mutaciones.
- Cambios de apariencia requieren pruebas de controlado/no controlado, callbacks, sistema, storage bloqueado/inválido y limpieza de listeners.
- Mantener pruebas SSR sin APIs de navegador y pruebas de contraste para las combinaciones predeterminadas.
- Antes de finalizar ejecutar las validaciones correspondientes: npm run typecheck, npm run lint, npm test, npm run format:check, npm run build, npm run build-storybook y npm run verify:package (o inspección equivalente si el entorno bloquea la instalación externa).
- No declarar una validación exitosa si no se ejecutó. Registrar limitaciones reales y no dar una etapa por completada con errores pendientes.
- No publicar, configurar credenciales, crear pipelines o desplegar Storybook como parte de una validación local.
