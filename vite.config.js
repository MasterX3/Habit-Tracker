import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Material UI face bundle-ul principal de ~580 kB (~180 kB gzip), ceea ce e
    // normal pentru o aplicație MUI. Ridicăm puțin limita la care Vite avertizează.
    chunkSizeWarningLimit: 700,
  },
})
