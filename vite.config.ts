import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: {
    // Capacitor (webDir) and the Azure pipeline expect the web app in build/.
    outDir: 'build',
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
  },
});
