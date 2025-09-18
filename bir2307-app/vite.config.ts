import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0", // ✅ para ma-access din ng ibang device sa same WiFi/LAN
    port: 5173       // default port
  }
})
