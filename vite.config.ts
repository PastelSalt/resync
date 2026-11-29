import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { apiDev } from './server/vitePlugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDev()],
})
