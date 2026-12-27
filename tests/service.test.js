// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { estimate, version as modelVersion } from '../zeta.js'
import { sample, pair, version, maxPositions, maxBytes } from '../api/contract.js'
import worker from '../api/service.js'
import { createZetaServer } from '../api/server.js'

const origin = 'https://example.org'
const request = (path, options) => worker.fetch(new Request(origin + path, options))
const post = (payload = sample, path = '/v1/estimate', type = 'application/json') =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': type },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  })

test('API version, model version and OpenAPI match the installed package', async () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
  assert.equal(version, pkg.version)
  assert.deepEqual(await (await request('/health')).json(), { status: 'ok', version, modelVersion })
  const spec = await (await request('/openapi.json')).json()
  assert.equal(spec.info.version, version)
  assert.equal(spec.servers[0].url, origin)
  assert.deepEqual(
    spec.paths['/v1/estimate'].post.requestBody.content['application/json'].example,
    sample,
  )
  assert.ok(spec.paths['/v1/batch'])
})

test('one API call matches local JS output including side to move', async () => {
  const res = await post()
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  const { meta, ...out } = await res.json()
  assert.deepEqual(out, estimate(sample))
  assert.equal(meta.lossThresholdCp, 80)
  assert.match(meta.credit, /ZetaChess and Zeta Studio Yazılım/)
  assert.equal(out.turn, 'b')
})

test('clock comparisons keep order, agree with single requests and omit echoing input', async () => {
  const res = await post(pair, '/v1/batch')
  assert.equal(res.status, 200)
  const { results } = await res.json()
  assert.deepEqual(
    results,
    pair.positions.map((p) => estimate(p)),
  )
  assert.ok(results[1].blackWin > results[0].blackWin)
  assert.ok(results[0].lossRisk > results[1].lossRisk)
  assert.equal(results[0].fen, undefined)
  const boundary = await post({ positions: Array(maxPositions).fill(sample) }, '/v1/batch')
  assert.equal((await boundary.json()).results.length, maxPositions)
})

test('invalid batch identifies first bad row and returns no partial result', async () => {
  for (const positions of [[], Array(maxPositions + 1).fill(sample), 'oops']) {
    const res = await post({ positions }, '/v1/batch')
    assert.equal(res.status, 422)
    assert.equal((await res.json()).error.code, 'batch')
  }
  const res = await post({ positions: [sample, { ...sample, cp: null }, sample] }, '/v1/batch')
  const error = await res.json()
  assert.equal(res.status, 422)
  assert.equal(error.results, undefined)
  assert.equal(error.error.code, 'score')
  assert.equal(error.error.index, 1)
})

test('reject unsupported model inputs without exposing internals', async () => {
  for (const [patch, code] of [
    [{ fen: 'foo' }, 'fen'],
    [{ fen: sample.fen.replace('49', '101') }, 'phase'],
    [{ cp: 401 }, 'score'],
    [{ cp: 1.2 }, 'score'],
    [{ increment: 0 }, 'tempo'],
    [{ baseSeconds: 600 }, 'tempo'],
    [{ whiteSeconds: null }, 'clocks'],
    [{ blackSeconds: 0 }, 'clocks'],
    [{ blackSeconds: 9999 }, 'clocks'],
    [{ rating: 2500 }, 'fields'],
    [{ fen: '7k/6Q1/6K1/8/8/8/8/8 b - - 0 40' }, 'over'],
  ]) {
    const res = await post({ ...sample, ...patch })
    assert.equal(res.status, 422)
    assert.equal((await res.json()).error.code, code)
  }
})

test('HTTP status codes cover malformed input, oversized requests and routing', async () => {
  for (const [response, code] of [
    [await post('{'), 400],
    [await post(null), 422],
    [await post(sample, '/v1/estimate', 'text/plain'), 415],
    [await post('x'.repeat(maxBytes + 1)), 413],
    [await request('/v1/estimate'), 405],
    [await request('/missing'), 404],
  ]) {
    assert.equal(response.status, code)
    assert.ok((await response.json()).error.message)
  }
})

test('hosted API permits cross-origin browser JSON calls', async () => {
  const res = await request('/v1/estimate', {
    method: 'OPTIONS',
    headers: { origin: 'https://example.net', 'Access-Control-Request-Method': 'POST' },
  })
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('access-control-allow-origin'), '*')
  assert.match(res.headers.get('access-control-allow-headers'), /Content-Type/i)
})

test('Node adapter defaults to local use, serves the same API and supports an explicit browser origin', async (t) => {
  for (const cors of ['', 'https://example.net']) {
    const server = createZetaServer({ cors })
    t.after(() => {
      server.closeAllConnections()
      server.close()
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const base = 'http://127.0.0.1:' + server.address().port
    const res = await fetch(base + '/v1/estimate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(sample),
    })
    assert.equal(res.headers.get('access-control-allow-origin'), cors || null)
    assert.equal((await res.json()).draw, estimate(sample).draw)
    assert.match(await (await fetch(base + '/')).text(), /Zeta Engine API/)
    assert.equal((await (await fetch(base + '/openapi.json')).json()).servers[0].url, base)
  }
})

test('portable client sends single and batch requests, preserving row errors', async (t) => {
  const { createClient } = await import('../api/client.js')
  const server = createZetaServer()
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const client = createClient('http://127.0.0.1:' + server.address().port + '/')
  const one = await client.estimate(sample)
  assert.equal(one.blackWin, estimate(sample).blackWin)
  const batch = await client.batch(pair.positions)
  assert.equal(batch.results[0].lossRisk, one.lossRisk)
  await assert.rejects(client.batch([sample, { ...sample, cp: 401 }]), {
    status: 422,
    code: 'score',
    index: 1,
  })
})
