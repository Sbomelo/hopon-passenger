import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backend = 'http://localhost:5101'
const staffPages = {
  target: backend,
  headers: { 'X-Hopon-Passenger-Proxy': '1' }
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '^/(Staff|Admin|Driver)(/|\\?|$)': staffPages,
      '/css': backend,
      '/js': backend,
      '/api': {
        target: backend,
        changeOrigin: true
      },
      '/hubs': {
        target: backend,
        changeOrigin: true,
        ws: true //web sockets for signalR
      }
    }
  }
})
