import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname);
  // During development Vite passes /api on to Express, just like Vercel does in production.
  const proxy = { '/api': { target: env.VITE_DEV_BACKEND || 'http://localhost:4000' } };

  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.js' },
  };
});
