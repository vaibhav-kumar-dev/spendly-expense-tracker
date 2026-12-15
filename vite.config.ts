import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build working on GitHub Pages or any sub-path
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Main bundle (React, Recharts, Motion) is ~270 kB gzipped; three.js + R3F load lazily in their own chunk.
  build: { chunkSizeWarningLimit: 1000 },
})
