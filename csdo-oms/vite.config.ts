import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: { port: 5173 },
  preview: { port: 4173 },
  build: { outDir: 'dist' },
})
