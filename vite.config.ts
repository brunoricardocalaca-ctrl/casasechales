import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/evolution': {
        target: 'https://evo.grupoeliteempresarial.com.br',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/evolution/, ''),
      },
    },
  },
})
