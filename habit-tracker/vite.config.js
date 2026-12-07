import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Material UI makes the main bundle about 620 kB (≈195 kB gzipped). That is normal
    // for an MUI app of this size, so the warning limit is raised slightly.
    chunkSizeWarningLimit: 700,
  },
})
