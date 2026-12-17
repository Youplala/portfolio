import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the engine cached when only the apartment changes.
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return id.endsWith('/three.core.js') ? 'three-core' : 'three';
        },
      },
    },
  },
});
