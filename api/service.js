// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { estimate } from '../zeta.js'
import { position, maxBytes, maxPositions, meta, spec } from './contract.js'
import { page, script } from './playground.js'

const errors = {
  fields: 'Use only fen, cp, whiteSeconds, blackSeconds and optional baseSeconds and increment.',
  batch: 'Send an object containing positions, an array of 1 to 16 entries.',
  fen: 'Provide a legal six-field chess FEN.',
  clocks: 'Supply both clocks as positive seconds before this decision, within 15+10 limits.',
  phase: 'The beta supports full moves 11 through 56.',
  score: 'cp must be integer centipawns for White, from -400 to 400.',
  tempo: 'Only GM rapid 15+10 is supported. Use baseSeconds 900 and increment 10.',
  over: 'This game is over.',
  forced: 'This position has only one legal move.',
  json: 'Send a valid UTF-8 JSON document.',
  size: 'Body limit is 16384 bytes.',
  content_type: 'Use Content-Type application/json without compression.',
  method: 'HTTP method not supported on this path.',
  not_found: 'Unknown API path.',
  internal: 'Unable to estimate this position.',
}
class Problem extends Error {
  constructor(code, status = 422, index) {
    super(errors[code])
    this.status = status
    this.error = { code, message: errors[code], ...(index === undefined ? {} : { index }) }
  }
}
function predict(p, index) {
  if (
    !p ||
    typeof p !== 'object' ||
    Array.isArray(p) ||
    Object.keys(p).some((k) => !Object.hasOwn(position.properties, k))
  )
    throw new Problem('fields', 422, index)
  if (
    typeof p.fen !== 'string' ||
    p.fen.length > 128 ||
    !/^[1-8rnbqkpRNBQKP/]+ [wb] (?:-|K?Q?k?q?) (?:-|[a-h][36]) [0-9]{1,4} [1-9][0-9]{0,4}$/.test(
      p.fen,
    ) ||
    p.fen.includes('  ')
  )
    throw new Problem('fen', 422, index)
  try {
    return estimate(p)
  } catch (e) {
    if (e instanceof RangeError && Object.hasOwn(errors, e.message))
      throw new Problem(e.message, 422, index)
    throw e
  }
}
async function readInput(request) {
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (
    type !== 'application/json' ||
    (request.headers.get('content-encoding') || 'identity') !== 'identity'
  )
    throw new Problem('content_type', 415)
  if (Number(request.headers.get('content-length')) > maxBytes) throw new Problem('size', 413)
  if (!request.body) throw new Problem('json', 400)
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let bytes = 0,
    raw = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maxBytes) {
        reader.cancel().catch(() => {})
        throw new Problem('size', 413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    return JSON.parse(raw + decoder.decode())
  } catch (e) {
    if (e instanceof Problem) throw e
    throw new Problem('json', 400)
  } finally {
    reader.releaseLock()
  }
}

const methods = new Map([
  ['/', 'GET'],
  ['/playground.js', 'GET'],
  ['/health', 'GET'],
  ['/openapi.json', 'GET'],
  ['/v1/estimate', 'POST'],
  ['/v1/batch', 'POST'],
])

export async function handle(request, { cors = '*' } = {}) {
  const url = new URL(request.url),
    path = url.pathname
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    'X-Zeta-Version': meta.version,
  })
  if (cors) headers.set('Access-Control-Allow-Origin', cors)
  const json = (body, status = 200) => Response.json(body, { headers, status })
  try {
    const method = methods.get(path)
    if (!method) throw new Problem('not_found', 404)
    if (request.method === 'OPTIONS') return new Response(null, { headers, status: 204 })
    if (request.method !== method) {
      headers.set('Allow', method + ', OPTIONS')
      throw new Problem('method', 405)
    }
    if (path === '/health')
      return json({ status: 'ok', version: meta.version, modelVersion: meta.modelVersion })
    if (path === '/openapi.json') return json(spec(url.origin))
    if (method === 'GET') {
      const html = path === '/'
      headers.set('Content-Type', html ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8')
      headers.set(
        'Content-Security-Policy',
        "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'",
      )
      return new Response(html ? page : script, { headers })
    }
    const data = await readInput(request)
    if (path === '/v1/estimate') return json({ ...predict(data), meta })
    if (
      !Array.isArray(data?.positions) ||
      Object.keys(data).length !== 1 ||
      data.positions.length < 1 ||
      data.positions.length > maxPositions
    )
      throw new Problem('batch')
    return json({ results: data.positions.map(predict), meta })
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.error }, e.status)
    return json({ error: { code: 'internal', message: errors.internal } }, 500)
  }
}
export default {
  fetch(request) {
    return handle(request)
  },
}
