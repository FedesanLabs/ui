import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Fedesan UI',
    brandUrl: 'https://github.com/FedesanLabs/ui',
    brandTarget: '_blank',
  }),
});
