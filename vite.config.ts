import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/auth': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/api/users': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/api/tickets': {
        target: 'http://localhost:5002',
        changeOrigin: true,
        secure: false
      },
      '/api/audit-logs': {
        target: 'http://localhost:5003',
        changeOrigin: true,
        secure: false
      },
      '/api/notifications': {
        target: 'http://localhost:5004',
        changeOrigin: true,
        secure: false
      }
    }
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})
