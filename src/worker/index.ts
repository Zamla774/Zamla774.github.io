import { Hono } from 'hono'

// Worker in front of the static site: a tiny health check plus an SPA fallback.
// The site has no status proxy and no outbound requests; everything it shows is
// either static content or edited locally in the browser.
type Env = {
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.get('/api/health', (c) => c.json({ ok: true }))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
