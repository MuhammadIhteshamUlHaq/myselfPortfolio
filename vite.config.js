import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolioSeo } from './scripts/vite-seo-plugin.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), portfolioSeo(env)],
    server: {
      host: '0.0.0.0',
      port: 5173,
      strictPort: true,
      // Allow the sandbox preview proxy (and any other e2b preview host).
      allowedHosts: ['.e2b.app'],
    },
    preview: {
      host: '0.0.0.0',
      port: 4173,
      allowedHosts: ['.e2b.app'],
    },
  };
});
