import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // The backend port lives in the shared .env file at the project root.
  const env = loadEnv(mode, '..', 'PORT');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Forward API calls to the backend, so no CORS setup is needed.
      proxy: {
        '/api': `http://localhost:${env.PORT || 3000}`,
      },
    },
  };
});
