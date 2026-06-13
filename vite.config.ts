import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/promptpal/',
  build: {
    rollupOptions: {
      output: {
        // Separar el runtime de React en su propio chunk: cambia poco entre
        // deploys, así el navegador lo cachea aunque el código de la app cambie.
        manualChunks(id) {
          if (
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/react/') ||
            id.includes('node_modules/scheduler')
          ) {
            return 'react'
          }
        },
      },
    },
  },
})
