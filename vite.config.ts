import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

export default defineConfig({
  server: { port: 5173, open: false },
  build: {
    target: 'es2022',
    cssMinify: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        privacy: resolve(root, 'privacy.html'),
        deletion: resolve(root, 'data-deletion.html'),
        anime: resolve(root, 'anime.html'),
      },
    },
  },
});
