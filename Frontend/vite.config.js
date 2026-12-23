import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { comprobarCsp } from './build/comprobarCsp.js'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), comprobarCsp()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    // URL del backend fija en los tests (no depende de un .env)
    env: { VITE_BACKEND_URL: 'https://api.test' },
    restoreMocks: true,
  },
})
