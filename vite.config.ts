import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: './tsconfig.build.json',
      insertTypesEntry: true,
      clearPureImport: false,
      beforeWriteFile: (filePath) => {
        const path = filePath.replaceAll('\\', '/');
        if (
          path.includes('/utils/') ||
          path.endsWith('/ColorModeContext.d.ts') ||
          path.endsWith('.styles.d.ts')
        )
          return false;
      },
    }),
  ],

  build: {
    copyPublicDir: false,
    lib: {
      entry: 'src/index.ts',
      name: 'FedesanUI',
      formats: ['es'],
      fileName: () => 'index.js',
    },

    sourcemap: true,

    rollupOptions: {
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^styled-components($|\/)/,
      ],
    },
  },
});
