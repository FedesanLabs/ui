import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { UIProvider } from '../src';
import { demoThemes } from './demoThemes';
import { useGlobals } from 'storybook/preview-api';

function getTheme(value: unknown) {
  return value === 'atelier'
    ? demoThemes.atelier
    : value === 'editorial'
      ? demoThemes.editorial
      : demoThemes.fedesan;
}

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  initialGlobals: { colorMode: 'system', theme: 'fedesan' },
  globalTypes: {
    colorMode: {
      description: 'Appearance',
      toolbar: {
        title: 'Appearance',
        icon: 'circlehollow',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'system', title: 'System' },
        ],
      },
    },
    theme: {
      description: 'Visual identity',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'fedesan', title: 'Fedesan UI' },
          { value: 'atelier', title: 'Atelier' },
          { value: 'editorial', title: 'Editorial' },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const [, updateGlobals] = useGlobals();
      return (
        <UIProvider
          theme={getTheme(context.globals.theme)}
          mode={
            context.globals.colorMode === 'light'
              ? 'light'
              : context.globals.colorMode === 'dark'
                ? 'dark'
                : 'system'
          }
          onModeChange={(colorMode) => updateGlobals({ colorMode })}
        >
          <Story />
        </UIProvider>
      );
    },
  ],
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: {
        order: [
          'Foundations',
          [
            'Introduction',
            'Colors',
            'Typography',
            'Spacing',
            'Sizing',
            'Border Radius',
            'Border Width',
            'Shadows',
            'Breakpoints',
            'Motion',
            'Z-Index',
            'Theming',
          ],
          'Components',
        ],
      },
    },
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
