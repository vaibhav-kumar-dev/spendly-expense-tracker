import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build working on GitHub Pages or any sub-path
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Recharts + Motion make one ~260 kB gzipped bundle; fine for a single-page demo.
  build: { chunkSizeWarningLimit: 1000 },
})
