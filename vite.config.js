import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Deux pages : l'app (index.html) et la scène du reel (studio.html)
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: 'index.html', studio: 'studio.html' } } },
})
