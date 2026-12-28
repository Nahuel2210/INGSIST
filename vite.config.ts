import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base './' permite publicar el mismo build en Vercel y en GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
