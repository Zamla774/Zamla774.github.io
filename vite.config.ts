import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Dev-only stand-in for the Worker's /api/health route.
 *
 * The Cloudflare plugin runs the Worker in workerd and routes requests through
 * Node's undici dispatcher, which Bun's fetch ignores (oven-sh/bun#39247). So
 * the plugin is used for `vite build` (which produces the real Worker bundle)
 * and this middleware answers the same route during `vite dev`.
 */
function devApi(): Plugin {
  return {
    name: 'dopamine-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // @cloudflare/workers-types supplies its own IncomingMessage, so read url loosely.
        const path = String((req as { url?: string }).url ?? '').split('?')[0]
        if (path !== '/api/health') return next()

        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({ ok: true }))
      })
    },
  }
}

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss(), ...(command === 'build' ? [cloudflare()] : []), devApi()],
  server: { port: 5173, strictPort: false },
}))
