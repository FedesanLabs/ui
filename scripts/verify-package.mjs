import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const temporary = mkdtempSync(join(tmpdir(), 'fedesan-ui-consumer-'));
// npm's JS entry avoids cmd.exe quoting and PowerShell execution policies.
const npmCli = process.env.npm_execpath;
assert(npmCli, 'Run this script with npm run verify:package');
function npm(args, cwd = root) {
  return execFileSync(process.execPath, [npmCli, ...args], {
    cwd,
    encoding: 'utf8',
  });
}
function write(name, contents) {
  writeFileSync(join(temporary, name), contents);
}

try {
  const [packed] = JSON.parse(
    npm([
      'pack',
      '--ignore-scripts',
      '--json',
      '--pack-destination',
      temporary,
    ]),
  );
  const paths = packed.files.map(({ path }) => path);
  assert(paths.includes('dist/index.js'));
  assert(paths.includes('dist/index.d.ts'));
  assert(paths.includes('dist/theme/styled.d.ts'));
  assert(paths.includes('dist/components/Button/Button.d.ts'));
  assert(paths.includes('dist/components/Button/Button.types.d.ts'));
  assert(paths.includes('dist/components/InputField/InputField.d.ts'));
  assert(paths.includes('dist/components/InputField/InputField.types.d.ts'));
  assert(paths.includes('dist/components/Card/Card.d.ts'));
  assert(paths.includes('dist/components/Card/Card.types.d.ts'));
  assert(paths.includes('dist/components/Badge/Badge.d.ts'));
  assert(paths.includes('dist/components/Badge/Badge.types.d.ts'));
  assert(!paths.some((path) => path.endsWith('InputField.styles.d.ts')));
  assert(!paths.some((path) => path.endsWith('Button.styles.d.ts')));
  assert(
    paths.every(
      (path) =>
        path.startsWith('dist/') ||
        ['package.json', 'README.md', 'LICENSE'].includes(path),
    ),
  );
  assert(
    !paths.some((path) =>
      /stories|test\.|demoThemes|\.storybook|utils\/|ColorModeContext|\.svg/.test(
        path,
      ),
    ),
  );

  const dependencies = Object.fromEntries(
    [
      'react',
      'react-dom',
      'styled-components',
      'typescript',
      '@types/react',
      '@types/react-dom',
      '@types/node',
      'vite',
    ].map((name) => [name, require(`${name}/package.json`).version]),
  );
  write(
    'package.json',
    JSON.stringify({
      private: true,
      type: 'module',
      dependencies: {
        ...dependencies,
        '@fedesanlabs/ui': `file:${join(temporary, packed.filename).replaceAll('\\', '/')}`,
      },
    }),
  );
  console.log(
    `Package contents verified: ${paths.length} files; installing in an external temporary project.`,
  );
  console.log(
    npm(
      ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund'],
      temporary,
    ),
  );

  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        types: ['node', 'react', 'react-dom'],
        skipLibCheck: false,
      },
      include: ['consumer.tsx'],
    }),
  );
  write(
    'consumer.tsx',
    `
import { UIProvider, Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, InputField, createTheme, useColorMode, defaultTheme, primitiveTokens } from '@fedesanlabs/ui';
import type { Theme, ThemeDefinition, ThemeOverrides, ColorMode, ResolvedColorMode, UIProviderProps, ColorModeContextValue, BadgeProps, BadgeColor, BadgeSize, BadgeVariant, ButtonProps, ButtonSize, ButtonVariant, CardProps, CardPadding, CardVariant, CardFooterAlign, InputFieldProps, InputFieldSize, InputFieldVariant, InputFieldType } from '@fedesanlabs/ui';
import { createRef } from 'react';
import { styled, useTheme } from 'styled-components';
const overrides: ThemeOverrides = { radius: { md: '12px' }, light: { colors: { primary: '#123456' } } };
const theme: ThemeDefinition = createTheme(overrides);
const Label = styled.span(({ theme }) => ({ color: theme.colors.textPrimary, borderRadius: theme.radius.md }));
// These errors must remain errors even after declaration generation.
// @ts-expect-error Unknown semantic token.
createTheme({ light: { colors: { unknownColor: '#fff' } } });
// @ts-expect-error Token values are strictly typed.
createTheme({ spacing: { 4: 42 } });
const variant: ButtonVariant = 'outline';
const size: ButtonSize = 'lg';
const buttonProps: ButtonProps = { variant, size, ref: createRef<HTMLButtonElement>(), children: 'Action', 'aria-label': 'Action', loading: false };
// @ts-expect-error Native button only, no polymorphic API.
const invalidButton = <Button as="a" href="/" />;
// @ts-expect-error Unknown variant.
const invalidVariant = <Button variant="unknown" />;
const fieldSize: InputFieldSize = 'md';
const fieldVariant: InputFieldVariant = 'filled';
const fieldType: InputFieldType = 'email';
const fieldProps: InputFieldProps = { size: fieldSize, variant: fieldVariant, type: fieldType, ref: createRef<HTMLInputElement>(), label: 'Email', name: 'email', autoComplete: 'email', errorMessage: undefined };
// @ts-expect-error Native HTML numeric size is not the visual sizing API.
const invalidFieldSize = <InputField size={20} />;
// @ts-expect-error Specialized input types have a separate API.
const invalidFieldType = <InputField type="checkbox" />;
// @ts-expect-error The public component is not polymorphic.
const invalidFieldElement = <InputField as="textarea" />;
const badgeColor: BadgeColor = 'success';
const badgeSize: BadgeSize = 'sm';
const badgeVariant: BadgeVariant = 'solid';
const badgeProps: BadgeProps = { color: badgeColor, size: badgeSize, variant: badgeVariant, ref: createRef<HTMLSpanElement>(), children: 'Ready', dot: true };
// @ts-expect-error Badge does not accept arbitrary visual intents.
const invalidBadgeColor = <Badge color="pending" />;
const cardVariant: CardVariant = 'elevated';
const cardPadding: CardPadding = 'lg';
const footerAlign: CardFooterAlign = 'end';
const cardProps: CardProps = { variant: cardVariant, padding: cardPadding, fullWidth: true, ref: createRef<HTMLDivElement>() };
const card = <Card {...cardProps}><CardHeader><CardTitle as="h2">Title</CardTitle><CardDescription>Description</CardDescription></CardHeader><CardContent>Content</CardContent><CardFooter align={footerAlign}>Actions</CardFooter></Card>;
const namedSections = <><CardHeader /><CardTitle /><CardDescription /><CardContent /><CardFooter /></>;
// @ts-expect-error Card title accepts only its documented semantic elements.
const invalidCardTitle = <CardTitle as="div" />;
function Example() {
  const appearance: ColorModeContextValue = useColorMode();
  const selected: ColorMode = appearance.mode;
  const resolved: ResolvedColorMode = appearance.resolvedMode;
  const active: Theme = useTheme();
  return <><Label>{selected}/{resolved}/{active.colors.primary}/{primitiveTokens.spacing[4]}</Label><Badge {...badgeProps} /><Button {...buttonProps} /><InputField {...fieldProps} />{card}{namedSections}</>;
}
const props: UIProviderProps = { theme, defaultMode: 'system', children: <Example /> };
export const app = <UIProvider {...props} />;
export const fallback = defaultTheme;
`,
  );
  write(
    'runtime.mjs',
    `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useTheme } from 'styled-components';
import { UIProvider, Badge, Button, Card, createTheme, useColorMode } from '@fedesanlabs/ui';
const theme = createTheme({ radius: { md: '12px' }, dark: { colors: { primary: '#abcdef' } } });
function Probe() { const mode = useColorMode(); const active = useTheme(); return createElement('span', null, mode.mode + '/' + mode.resolvedMode + '/' + active.colors.primary + '/' + active.radius.md); }
const html = renderToString(createElement(UIProvider, { theme, mode: 'dark', globalStyles: false }, createElement(Probe)));
assert.equal(html, '<span>dark/dark/#abcdef/12px</span>');
const buttonHtml = renderToString(createElement(UIProvider, { theme, mode: 'dark', globalStyles: false }, createElement(Button, { loading: true }, 'Save')));
assert.match(buttonHtml, /<button/);
assert.match(buttonHtml, /type="button"/);
assert.match(buttonHtml, /aria-busy="true"/);
assert.match(buttonHtml, /disabled/);
assert.match(buttonHtml, /Save/);
const inputHtml = renderToString(createElement(UIProvider, { theme, mode: 'dark', globalStyles: false }, createElement(InputField, { label: 'Email', type: 'email', name: 'email', errorMessage: 'Invalid email', required: true })));
assert.match(inputHtml, /<input/);
assert.match(inputHtml, /type="email"/);
assert.match(inputHtml, /aria-invalid="true"/);
assert.match(inputHtml, /aria-describedby=/);
assert.match(inputHtml, /Invalid email/);
const labelId = inputHtml.match(/<label[^>]*for="([^"]+)"/)[1];
assert(inputHtml.includes('id="' + labelId + '"'));
const cardHtml = renderToString(createElement(UIProvider, { theme, mode: 'dark', globalStyles: false }, createElement(Card, { variant: 'elevated' }, 'Content')));
assert.match(cardHtml, /<div/);
assert.match(cardHtml, /Content/);
const badgeHtml = renderToString(createElement(UIProvider, { theme, mode: 'dark', globalStyles: false }, createElement(Badge, { color: 'success', dot: true }, 'Ready')));
assert.match(badgeHtml, /<span/);
assert.match(badgeHtml, /Ready/);
const consumerRequire = createRequire(import.meta.url);
const libraryRequire = createRequire(import.meta.resolve('@fedesanlabs/ui'));
for (const name of ['react', 'react-dom', 'styled-components']) assert.equal(libraryRequire.resolve(name), consumerRequire.resolve(name));
console.log('External ESM imports, SSR provider and shared peer instances: OK');
`,
  );
  execFileSync(
    process.execPath,
    [join(temporary, 'node_modules/typescript/bin/tsc'), '--noEmit'],
    { cwd: temporary, stdio: 'inherit' },
  );
  execFileSync(process.execPath, ['runtime.mjs'], {
    cwd: temporary,
    stdio: 'inherit',
  });
  write(
    'index.html',
    '<!doctype html><html lang="en"><head><title>Consumer</title></head><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>',
  );
  write(
    'main.tsx',
    "import { createRoot } from 'react-dom/client'; import { app } from './consumer'; createRoot(document.getElementById('root')!).render(app);",
  );
  execFileSync(
    process.execPath,
    [join(temporary, 'node_modules/vite/bin/vite.js'), 'build'],
    { cwd: temporary, stdio: 'inherit' },
  );
  const declarations = readFileSync(join(root, 'dist/index.d.ts'), 'utf8');
  assert(
    declarations.includes("import './theme/styled'"),
    'DefaultTheme augmentation must be reachable from the public entry.',
  );
  console.log('External TypeScript consumer and Vite build: OK');
} finally {
  // Verify the absolute deletion target remains one direct child of the OS temp directory.
  assert.equal(dirname(resolve(temporary)), resolve(tmpdir()));
  assert(basename(temporary).startsWith('fedesan-ui-consumer-'));
  rmSync(temporary, { recursive: true, force: true });
}
