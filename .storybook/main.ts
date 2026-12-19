import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  stories: ['./**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
  viteFinal: async (config) => ({
    ...config,
    plugins: config.plugins?.filter(
      (plugin) =>
        !plugin ||
        !(
          typeof plugin === 'object' &&
          'name' in plugin &&
          plugin.name === 'unplugin-dts'
        ),
    ),
    build: { ...config.build, lib: undefined },
  }),
});
