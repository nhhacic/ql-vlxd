import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200 },
  server: { port: 5190, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5191, strictPort: true, host: '127.0.0.1' },
  test: { include: ['src/**/*.test.ts'] },
});
