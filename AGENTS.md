# Reglas para contribuir a Fedesan UI

## Alcance

- Librería React agnóstica del dominio. No introducir lógica de negocio, APIs, autenticación, router, Redux, RTK Query ni dependencias de aplicaciones consumidoras.
- Mantener separación de responsabilidades, composición, contratos explícitos, tipado estricto y API pública pequeña. Evitar abstracciones anticipadas y directorios vacíos.
- El estado actual es Foundations. Implementar componentes sólo cuando la tarea los autorice expresamente.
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

## Pruebas y cierre

- Priorizar pruebas de comportamiento; evitar snapshots extensivos y pruebas que sólo repitan detalles internos.
- Cambios de theming requieren pruebas de merge profundo, defaults, undefined, aislamiento y ausencia de mutaciones.
- Cambios de apariencia requieren pruebas de controlado/no controlado, callbacks, sistema, storage bloqueado/inválido y limpieza de listeners.
- Mantener pruebas SSR sin APIs de navegador y pruebas de contraste para las combinaciones predeterminadas.
- Antes de finalizar ejecutar las validaciones correspondientes: npm run typecheck, npm run lint, npm test, npm run format:check, npm run build, npm run build-storybook y npm run verify:package (o inspección equivalente si el entorno bloquea la instalación externa).
- No declarar una validación exitosa si no se ejecutó. Registrar limitaciones reales y no dar una etapa por completada con errores pendientes.
- No publicar, configurar credenciales, crear pipelines o desplegar Storybook como parte de una validación local.
