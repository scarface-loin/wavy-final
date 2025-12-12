import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Optimisation pour éviter les erreurs de dépendances avec transformers.js
  optimizeDeps: {
    exclude: ['@xenova/transformers']
  },
  server: {
    // Permet de servir les fichiers statiques correctement
    fs: {
      strict: false
    }
  }
})