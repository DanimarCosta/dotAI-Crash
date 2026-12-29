import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Caminhos relativos: o build roda em qualquer subpasta (GitHub Pages, itch.io etc.).
  base: './',
  plugins: [react(), tailwindcss()],
})
