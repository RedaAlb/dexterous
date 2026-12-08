import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import os from 'node:os';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  // Store Vite dep-optimizer cache outside Dropbox to prevent file-sync lock races on Windows
  cacheDir: path.join(os.tmpdir(), 'dexterous-3d-hero-vite'),
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'three-vendor': ['three'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});
