import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const rootDir = import.meta.dirname;

export default defineConfig({
  root: path.resolve(rootDir, 'client'),
  base: './',
  plugins: [react()],
  build: {
    outDir: path.resolve(rootDir, 'public'),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
