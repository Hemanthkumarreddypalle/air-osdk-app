import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const DEFAULT_FOUNDRY_URL =
  'https://hemanthkumarreddypalle.euw-3.palantirfoundry.co.uk'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const foundryUrl = env.VITE_FOUNDRY_URL || DEFAULT_FOUNDRY_URL

  return {
    plugins: [react()],
    server: {
      port: 8080,
      proxy: {
        '/foundry': {
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/foundry/, ''),
          secure: true,
          target: foundryUrl,
        },
      },
      strictPort: true,
    },
  }
})
