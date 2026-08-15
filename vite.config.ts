import path from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // Served from https://kc2wong.github.io/handy-shadcnui/ — assets must resolve under that
  // subpath in production, but dev/preview still serve from the root.
  base: command === 'build' ? '/handy-shadcnui/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}));
