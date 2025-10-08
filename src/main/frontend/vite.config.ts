import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/send-message': {
        target: 'http://localhost:12001',
        changeOrigin: true,
      },
      '/tasks': {
        target: 'http://localhost:12001',
        changeOrigin: true,
      },
    },
  },
})