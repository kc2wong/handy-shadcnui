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
      // One .d.ts per source file (mirroring dist/*.js), not a single bundled dist/index.d.ts —
      // required so subpath imports like 'handy-shadcnui/components/hui-text' resolve their own
      // types instead of needing the whole rolled-up index.d.ts.
    }),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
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
      // preserveModules keeps every source file as its own output chunk (mirroring src/'s
      // structure into dist/) instead of rolling everything into one dist/index.js. A single
      // bundle meant importing ANY export — even a side-effect-free one like HuiText — evaluated
      // every other component's module too, including ones that call React.createContext() at
      // module scope (hui-accordion, the toast/dialog/spinner contexts, shadcn's drawer/carousel
      // primitives), which crashes when the importing file has no client ancestor. With
      // preserveModules + the package.json subpath exports below, a consumer that imports from
      // 'handy-shadcnui/components/hui-text' only evaluates that file and its real dependencies.
      output: [
        {
          format: 'es',
          dir: 'dist',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
        {
          format: 'cjs',
          dir: 'dist',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].cjs',
          exports: 'named',
        },
      ],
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
