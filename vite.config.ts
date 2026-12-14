import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { apiDevServer } from './vite-plugins/apiDevServer.ts';

export const alias = {
  '@': fileURLToPath(new URL('./src', import.meta.url)),
  '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
  '@data': fileURLToPath(new URL('./data', import.meta.url)),
};

export default defineConfig({
  plugins: [react(), apiDevServer()],
  resolve: { alias },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
});
