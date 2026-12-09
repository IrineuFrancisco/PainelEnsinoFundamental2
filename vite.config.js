import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Plugin de desenvolvimento: ao rodar `npm run dev`, garante automaticamente
 * que a API local SQLite (porta 3006) esteja rodando, sem precisar abrir
 * um segundo terminal para `npm run server`.
 */
function autoStartAulasApiPlugin() {
  return {
    name: 'auto-start-aulas-api',
    configureServer(server) {
      let apiProcess = null

      fetch('http://127.0.0.1:3006/api/health')
        .then((res) => {
          if (res.ok) return
          throw new Error('not ok')
        })
        .catch(() => {
          const scriptPath = path.join(__dirname, 'server', 'index.js')
          apiProcess = spawn(process.execPath, [scriptPath], {
            cwd: __dirname,
            env: { ...process.env, PORT: '3006', HOST: '127.0.0.1' },
            stdio: 'inherit',
          })
          apiProcess.on('error', (err) => {
            console.error('[Vite] Falha ao iniciar API SQLite local:', err)
          })
        })

      const cleanup = () => {
        if (apiProcess && !apiProcess.killed) {
          apiProcess.kill()
          apiProcess = null
        }
      }

      server.httpServer?.once('close', cleanup)
      process.once('exit', cleanup)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    autoStartAulasApiPlugin(),
    react(),
    legacy({
      targets: ['chrome >= 49', 'safari >= 10', 'edge >= 15', 'firefox >= 45', 'not dead'],
      renderModernChunks: true,
    }),
  ],
  build: {
    cssTarget: 'chrome60',
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3006',
        changeOrigin: true,
      },
      '/supabase': {
        target: 'https://qfnibnhjdnczxoublxif.supabase.co',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/supabase/, ''),
      },
    },
  },
})
