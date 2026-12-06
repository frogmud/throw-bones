import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Serves api/design.ts under `pnpm dev`, as Vercel does in production. Needs ANTHROPIC_API_KEY in the shell. */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/design', async (req, res) => {
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk as Buffer)
        const mod = await server.ssrLoadModule('/api/design.ts')
        const response: Response =
          req.method === 'POST'
            ? await mod.POST(
                new Request('http://localhost/api/design', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json', 'x-forwarded-for': 'dev' },
                  body: Buffer.concat(chunks),
                }),
              )
            : mod.GET()
        res.statusCode = response.status
        res.setHeader('content-type', response.headers.get('content-type') ?? 'application/json')
        // Passed on piece by piece: the answer is a stream of steps.
        if (response.body) for await (const piece of response.body) res.write(piece)
        res.end()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devApi()],
  server: { port: 4003 },
})
