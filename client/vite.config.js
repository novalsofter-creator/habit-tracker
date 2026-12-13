import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Прокси /api → Express, чтобы в dev не было проблем с CORS
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
    },
  },
});
