import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/cube-master/',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // The language dictionary is loaded with a top-level await.
    target: 'es2022',
    rollupOptions: {
      output: {
        // three.js gets its own chunk; jsPDF stays a dynamic import, loaded only when a PDF is exported.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
        },
      },
    },
  },
});
