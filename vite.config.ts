import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Project Pages URL: https://kaking1126.github.io/facialRecognition/
  base: process.env.GITHUB_PAGES === 'true' ? '/facialRecognition/' : '/',
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['@vladmandic/human'],
  },
  server: {
    port: 5173,
    strictPort: true,
  },
})
