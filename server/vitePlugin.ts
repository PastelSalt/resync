// Serves /api during `npm run dev`, running the same function as the deployed site.
import { loadEnv, type Plugin } from 'vite'
import { isDatabaseUrl } from './databaseUrl.ts'
import { send, toRequest } from './node.ts'

interface Fetcher {
  fetch(request: Request): Promise<Response>
}

export function apiDev(): Plugin {
  return {
    name: 'resync-api',
    apply: 'serve',
    configureServer(server) {
      const { root, mode } = server.config
      // From .env.local. The browser never receives it. Nothing is set when there is
      // none: Node would store a missing value as the text "undefined".
      const { DATABASE_URL } = loadEnv(mode, root, 'DATABASE_')
      if (DATABASE_URL) process.env.DATABASE_URL = DATABASE_URL

      server.middlewares.use((incoming, outgoing, next) => {
        if (!/^\/api(\/|\?|$)/.test(incoming.url ?? '')) {
          next()
          return
        }
        const answer = async () => {
          if (!isDatabaseUrl(process.env.DATABASE_URL)) {
            const message = 'DATABASE_URL is not set. Put it in .env.local and restart.'
            return Response.json({ error: { code: 'server_error', message } }, { status: 503 })
          }
          const loaded = await server.ssrLoadModule('/api/index.ts')
          return (loaded.default as Fetcher).fetch(toRequest(incoming))
        }
        answer()
          .then((response) => send(response, outgoing))
          .catch(next)
      })
    },
  }
}
