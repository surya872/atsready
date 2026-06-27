import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local dev only: proxy /api calls to the small Express server in server/dev-server.js
// (see package.json "dev:api"). In production on Vercel, the files in /api are deployed
// as serverless functions automatically and this proxy is not used.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
})
