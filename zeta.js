// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { Chess } from './vendor/chess.js'
import { weights } from './model/parameters.js'

export const credit = 'Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.'
export const version = '0.1.0-beta.1'

/** Only two comparable GMs at 15+10. cp is always White's perspective. */
export function estimate({ fen, cp, whiteSeconds, blackSeconds, baseSeconds = 900, increment = 10 }) {
  if (baseSeconds !== 900 || increment !== 10) throw new RangeError('tempo')
  if (!Number.isInteger(cp) || Math.abs(cp) > 400) throw new RangeError('score')
  if (typeof fen !== 'string' || fen.trim().split(/\s+/).length !== 6 || fen.length > 128)
    throw new RangeError('fen')
  let game
  try {
    game = new Chess(fen.trim())
  } catch {
    throw new RangeError('fen')
  }
  const turn = game.turn()
  const sign = turn === 'w' ? 1 : -1
  const ply = 2 * game.moveNumber() - (turn === 'w' ? 1 : 0)
  if (ply < 21 || ply > 112) throw new RangeError('phase')
  const pieces = game.board().flat().filter(Boolean)
  const king = pieces.find((p) => p.color !== turn && p.type === 'k')
  if (!king || game.isAttacked(king.square, turn) || pieces.length > 32) throw new RangeError('fen')
  if (game.isGameOver()) throw new RangeError('over')
  const moves = game.moves({ verbose: true })
  if (moves.length < 2) throw new RangeError('forced')
  if (
    ![whiteSeconds, blackSeconds].every(
      (t, i) => Number.isFinite(t) && t > 0 && t <= 900 + 10 * Math.floor((ply - i) / 2),
    )
  )
    throw new RangeError('clocks')
  const [own, rival] = turn === 'w' ? [whiteSeconds, blackSeconds] : [blackSeconds, whiteSeconds]
  const e = (cp * sign) / 100,
    a = Math.abs(e)
  const room = Math.log((own + 10) / 130),
    other = Math.log((rival + 10) / 130)
  const phase = (ply - 60) / 40,
    mob = (Math.min(moves.length, 60) - 30) / 20
  const mat = (pieces.length - 20) / 10
  const captures = moves.filter((m) => m.captured).length
  const c = Math.min(captures, 10) / 5,
    check = Number(game.inCheck())
  const x = [
    1,
    e,
    a,
    Math.tanh(e * 2),
    Math.tanh(a * 2),
    room,
    other,
    phase,
    mob,
    mat,
    c,
    check,
    room * e,
    other * e,
    phase * e,
    mat * e,
    room * a,
    other * a,
    phase * a,
    mob * a,
    mat * a,
    c * a,
    check * a,
    room * mob,
    room * c,
    mat * phase,
  ]
  const [draw, win, lossRisk] = weights.map(
    (b) => 1 / (1 + Math.exp(-b.reduce((s, w, i) => s + w * x[i], 0))),
  )
  const whiteWin = (1 - draw) * (sign > 0 ? win : 1 - win)
  return {
    whiteWin,
    draw,
    blackWin: (1 - draw) * (sign > 0 ? 1 - win : win),
    whiteScore: whiteWin + draw / 2,
    lossRisk,
    turn,
    ply,
    legal: moves.length,
    captures,
    inCheck: !!check,
  }
}
