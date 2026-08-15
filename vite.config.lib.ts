import path from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    dts({
      tsconfigPath: './tsconfig.lib.json',
      // Roll every emitted .d.ts up into a single dist/index.d.ts (via @microsoft/api-extractor,
      // the same tool @fluentui/react-components uses), instead of one .d.ts per source file.
      bundleTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      // Match bare specifiers AND their subpaths (e.g. '@base-ui/react/accordion') — a plain
      // string list only matches exact ids, so subpath imports were silently bundled, pulling in
      // @base-ui/react's internal CJS use-sync-external-store shim and breaking at runtime.
      external: (id) => {
        const externalPackages = [
          'react',
          'react-dom',
          '@base-ui/react',
          'usehooks-ts',
          'date-fns',
          'embla-carousel-react',
          'react-day-picker',
          'lucide-react',
          'tailwind-merge',
          'clsx',
          'class-variance-authority',
        ];
        return externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`));
      },
    },
    sourcemap: true,
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
