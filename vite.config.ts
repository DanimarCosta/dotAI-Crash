import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Caminhos relativos: o build roda em qualquer subpasta (GitHub Pages, itch.io etc.).
  base: './',
  // O pedaço do 3D (three.js) só carrega na cidade.
  build: { chunkSizeWarningLimit: 900 },
  plugins: [react(), tailwindcss()],
})
