// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { createServer } from 'node:http'
import { Readable } from 'node:stream'
import { pathToFileURL } from 'node:url'
import { handle } from './service.js'
import { credit } from '../zeta.js'

// Keep the default listener local. Set ZETA_ORIGIN to the public HTTPS origin behind a proxy.
export function createZetaServer({ cors = '', origin = '' } = {}) {
  const canonical = origin ? new URL(origin).origin : null
  const server = createServer(
    { requestTimeout: 15000, headersTimeout: 10000, maxHeaderSize: 8192 },
    async (req, res) => {
      try {
        const { port } = server.address()
        const base = canonical || 'http://127.0.0.1:' + port
        const incoming = new Headers()
        for (const key of ['content-type', 'content-encoding', 'content-length']) {
          if (req.headers[key]) incoming.set(key, req.headers[key])
        }
        const init = { method: req.method, headers: incoming }
        if (req.method === 'POST') {
          init.body = Readable.toWeb(req)
          init.duplex = 'half'
        }
        const response = await handle(new Request(base + req.url, init), { cors })
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(Buffer.from(await response.arrayBuffer()))
      } catch {
        if (!res.headersSent) res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { code: 'request', message: 'Invalid HTTP request.' } }))
      }
    },
  )
  server.keepAliveTimeout = 5000
  return server
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const host = process.env.HOST || '127.0.0.1',
    port = Number(process.env.PORT || 8787)
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw Error('Set PORT to an integer from 1 to 65535.')
  const app = createZetaServer({ cors: process.env.ZETA_CORS_ORIGIN, origin: process.env.ZETA_ORIGIN })
  app.listen(port, host, () => {
    console.log(credit)
    console.log('Zeta Engine API · http://' + host + ':' + port + '/')
  })
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => app.close())
}
