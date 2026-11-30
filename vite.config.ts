import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      base: './',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // Only embedded for local `npm run dev`; production builds never contain a key.
        'process.env.API_KEY': JSON.stringify(mode === 'development' ? (env.GEMINI_API_KEY || '') : ''),
        'process.env.GEMINI_API_KEY': JSON.stringify(mode === 'development' ? (env.GEMINI_API_KEY || '') : '')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
