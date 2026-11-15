// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Read the shared project .env one level up. Vite exposes only VITE_* keys to the browser.
  envDir: '..',
  server: {
    port: 5173,
    strictPort: false,
  },
});
