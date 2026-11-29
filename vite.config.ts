import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { isDatabaseUrl } from './server/databaseUrl.ts'
import { apiDev } from './server/vitePlugin.ts'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, import.meta.dirname, ['VITE_', 'DATABASE_'])
  // The app uses the server. It uses made-up data kept in the browser when asked
  // to (VITE_SAMPLE_DATA=1), and during development while there is no database.
  const sample = env.VITE_SAMPLE_DATA === '1' || (command === 'serve' && !isDatabaseUrl(env.DATABASE_URL))

  return {
    plugins: [react(), apiDev()],
    define: { 'import.meta.env.VITE_SAMPLE_DATA': JSON.stringify(sample ? '1' : '') },
  }
})
