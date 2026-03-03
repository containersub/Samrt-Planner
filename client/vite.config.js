import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api/opentripmap': {
        target: 'https://api.opentripmap.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/opentripmap/, '/0.1'),
        timeout: 30000,
      },
    },
  },
})
