// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
// Optional external UCI process. The position stays in the worker.
import { Chess } from './vendor/chess.js'
const base = 'https://unpkg.com/stockfish@18.0.0/src/stockfish-18-lite-single.'
let assets
async function get(ext, hash) {
  const res = await fetch(base + ext, {
    integrity: 'sha256-' + hash,
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    signal: AbortSignal.timeout(45000),
  })
  if (!res.ok) throw Error('download')
  return URL.createObjectURL(await res.blob())
}
export async function analyse(fen, signal) {
  if (!assets)
    assets = Promise.all([
      get('js', 'IngAUFfzgUkfHJuz5EyfWSCzoAvvl1njPMZYJ2mh8f4='),
      get('wasm', 'qPvAXsaSC1bXSFgm3LAsX/0oJry/dRz5cwRvI3qQlvE='),
    ]).catch((e) => {
      assets = null
      throw e
    })
  const [script, wasm] = await assets
  signal.throwIfAborted()
  const board = new Chess(fen)
  if (board.isGameOver()) throw Error('over')
  return new Promise((resolve, reject) => {
    const engine = new Worker(script + '#' + encodeURIComponent(wasm))
    const lines = new Map()
    const timer = setTimeout(() => stop(Error('timeout')), 30000)
    function stop(error) {
      engine.terminate()
      clearTimeout(timer)
      if (error) reject(error)
      else resolve([...lines.entries()].sort(([a], [b]) => a - b).map(([, x]) => x))
    }
    signal.addEventListener('abort', () => stop(Error('abort')), { once: true })
    engine.onerror = () => stop(Error('worker'))
    engine.onmessage = ({ data }) => {
      const send = (s) => engine.postMessage(s)
      if (data === 'uciok') {
        send('setoption name MultiPV value 3')
        send('isready')
      }
      if (data === 'readyok') {
        send('position fen ' + board.fen())
        send('go depth 15 movetime 2600')
      }
      const match = data.match(/^info depth (\d+).*?multipv (\d+) score (cp|mate) (-?\d+) .*?pv (.+)/)
      if (match) {
        const [, depth, id, unit, score, pv] = match
        const b = new Chess(fen),
          moves = []
        try {
          for (const u of pv.trim().split(' ').slice(0, 6)) {
            if (b.turn() === 'w' || !moves.length)
              moves.push(b.moveNumber() + (b.turn() === 'b' ? '...' : '.'))
            moves.push(b.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san)
          }
          const value = Number(score) * (board.turn() === 'w' ? 1 : -1)
          lines.set(Number(id), {
            depth: Number(depth),
            cp: unit === 'cp' ? value : null,
            mate: unit === 'mate' ? value : null,
            moves: moves.join(' '),
          })
        } catch {
          /* Ignore incomplete lines. */
        }
      }
      if (data.startsWith('bestmove')) stop(lines.has(1) ? null : Error('no lines'))
    }
    engine.postMessage('uci')
  })
}
