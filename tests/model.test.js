// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Chess } from '../vendor/chess.js'
import { estimate } from '../zeta.js'
import { examples } from '../examples.js'

const sample = { ...examples[0], cp: -192 }
test('reference output on Black move 49', () => {
  const r = estimate(sample)
  assert.equal(r.turn, 'b')
  assert.equal(r.ply, 98)
  assert.equal(r.legal, 29)
  assert.equal(r.captures, 3)
  assert.deepEqual([r.whiteWin, r.draw, r.blackWin, r.lossRisk].map(x => Math.round(100*x)), [10,27,63,22])
  assert.equal(r.whiteScore, r.whiteWin + r.draw/2)
})

test('probabilities are finite, normalized and independent of supplied names and future moves', () => {
  for (const e of examples) {
    for (const cp of [-400, -95, 0, 95, 400]) {
      for (const whiteSeconds of [1, 15, 120, 900]) {
        const s = { ...e, cp, whiteSeconds }
        const r = estimate(s)
        assert.ok(Math.abs(r.whiteWin + r.draw + r.blackWin - 1) < 1e-10)
        for (const p of [r.whiteWin, r.draw, r.blackWin, r.lossRisk]) assert.ok(p>=0 && p<=1)
        assert.deepEqual(r, estimate({ ...s, names: null, reply: null, san: null, lines: [] }))
      }
    }
  }
})
test('clock scenarios change predictions without changing the board', () => {
  const r = estimate(sample)
  const more = estimate({ ...sample, blackSeconds: 120 })
  assert.ok(more.lossRisk < r.lossRisk)
  assert.ok(more.blackWin > r.blackWin)
  assert.equal(more.legal, r.legal)
})
test('out of domain inputs do not silently produce percentages', () => {
  for (const patch of [{cp:401}, {cp:NaN}, {cp:null}, {increment:0}, {baseSeconds:180},
    {fen:'bad'}, {fen:new Chess().fen()}, {whiteSeconds:-3}, {blackSeconds:1800},
    {fen:'7k/6Q1/6K1/8/8/8/8/8 b - - 0 40'}]) {
    assert.throws(() => estimate({...sample, ...patch}), RangeError)
  }
})
test('all recorded moves, analysis lines and continuations are legal', () => {
  for (const e of examples) {
    for (const line of [...e.lines, e.reply]) {
      const b = new Chess(e.fen)
      if (line === e.reply) b.move(e.san)
      for (const move of line.moves.replace(/\d+\.+/g,'').trim().split(/\s+/)) b.move(move)
    }
  }
})
