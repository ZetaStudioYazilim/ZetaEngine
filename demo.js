// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { Chess } from './vendor/chess.js'
import { piece } from './pieces.js'
import { examples } from './examples.js'
import { analyse } from './analysis.js'
import { clock } from './element.js?ui=night-1'

const $ = (id) => document.getElementById(id)
let tr = navigator.language.startsWith('tr'),
  flip = false,
  selected,
  request,
  operation
let frames = [],
  index = 0,
  clocks,
  sample
const t = (a, b) => (tr ? a : b)
const state = () => frames[index]
const cpText = (n) =>
  n == null ? '#' : (n > 0 ? '+' : '') + (n / 100).toFixed(2).replace('.', t(',', '.'))
const desc = [
  [
    'Siyahın kalesi a3 atını a2 kalesine bağlıyor. Hemen e4 sürmek, beyaza f piyonu ile merkezi açma fırsatı veriyor.',
    'The a6 rook pins the knight to the rook on a2. Pushing the e-pawn now lets White open the center with the f-pawn.',
  ],
  [
    'Beyazın h5 atı g7 filini koruyor. Fil h6’ya giderse siyahın d3’e atlayıp c1 kalesiyle f2 piyonuna aynı anda saldırma fikri var.',
    'The h5 knight guards the bishop on g7. If the bishop takes h6, a knight jump to d3 hits both c1 and f2.',
  ],
  [
    'Beyaz d1 kalesini son sıraya getirerek f8 filine baskıyı artırabiliyor. Hemen f8’den almak siyaha kaleyle geri alma fırsatı veriyor.',
    'White can bring the d1 rook to the back rank and add pressure on f8. Taking on f8 immediately lets Black recapture with the rook.',
  ],
]
function fresh(i) {
  sample = i
  const a = examples[i]
  clocks = [a.whiteSeconds, a.blackSeconds]
  frames = [{ fen: a.fen, cp: a.lines[0].cp, lines: a.lines, record: true }]
  index = 0
  render()
}
function locale() {
  document.documentElement.lang = tr ? 'tr' : 'en'
  document.querySelectorAll('[data-tr]').forEach((el) => (el.textContent = t(el.dataset.tr, el.dataset.en)))
  for (const [id, trName, enName] of [
    ['game', 'Örnek parti', 'Sample game'],
    ['lang', 'Switch to English', 'Türkçeye geç'],
    ['embed', 'Siteye ekle', 'Embed'],
    ['fen', 'FEN gir', 'Enter FEN'],
    ['flip', 'Tahtayı çevir', 'Flip board'],
    ['copy', 'FEN kopyala', 'Copy FEN'],
    ['back', 'Önceki hamle', 'Previous move'],
    ['reset', 'Başlangıca dön', 'Reset board'],
    ['forward', 'Sonraki hamle', 'Next move'],
    ['close', 'Kapat', 'Close'],
    ['cp', 'Beyaza göre motor puanı', 'Engine score for White'],
    ['board', 'Tahta', 'Chessboard'],
    ['meter', 'Beyazın beklenen puanı', 'White expected score'],
  ]) {
    const el = $(id)
    el.setAttribute('aria-label', t(trName, enName))
    if (id !== 'meter' && id !== 'board') el.title = t(trName, enName)
  }
  $('game').replaceChildren(
    ...examples.map((x, i) => new Option(x.names.map((n) => n.split(' ').at(-1)).join(' – '), i)),
  )
  if (sample === -1) $('game').add(new Option(t('Kendi konumum', 'Custom position'), '-1'))
  $('game').value = String(sample)
  $('method').textContent = t(
    '15+10 oynayan iki büyükusta için motor puanı, iki saat, oyun evresi, taşlar ve yasal hamlelerden yararlanır. Üç sonuç olasılığı partinin sonunu, risk yüzdesi yalnızca sıradaki kararı anlatır. Oyuncu kimliği kullanılmaz. Bu araç analiz ve yayın içindir. Kendi devam eden partinde kullanma.',
    'For two GMs at 15+10, Zeta combines engine score, clocks, game phase, material and legal moves. The three probabilities refer to the final result. Risk refers only to the current move. Player identity is excluded. For review and commentary. Never use this in your own ongoing game.',
  )
}
// Keep the editable player clocks mounted while the widget publishes new predictions.
const playerRows = ['w', 'b'].map((color) => {
  const row = $('player').content.firstElementChild.cloneNode(true)
  row.querySelector('.avatar').innerHTML = piece({ color, type: 'n' })
  return row
})
const clockInputs = playerRows.map((row) => row.querySelector('input'))
function players() {
  const b = new Chess(state().fen)
  const w = b.turn() === 'w'
  const colors = [t('Beyaz', 'White'), t('Siyah', 'Black')]
  const names = examples[sample]?.names || colors
  playerRows.forEach((row, i) => {
    const parent = $((flip ? i : 1 - i) ? 'bottom' : 'top')
    if (row.parentNode !== parent) parent.replaceChildren(row)
    row.classList.toggle('active', i === (w ? 0 : 1))
    row.querySelector('.name').textContent = names[i]
    row.querySelector('.gm').hidden = sample === -1
    const timer = clockInputs[i]
    const title = colors[i] + t(' süresi (dk:sn)', ' time (mm:ss)')
    timer.setAttribute('aria-label', title)
    timer.parentElement.title = title
    timer.value = clock(clocks[i])
  })
  $('move').textContent = t(
    b.moveNumber() + '. hamle · ' + (w ? 'Beyaz oynar' : 'Siyah oynar'),
    'Move ' + b.moveNumber() + ' · ' + (w ? 'White to move' : 'Black to move'),
  )
}
function board() {
  const f = state(),
    b = new Chess(f.fen)
  const targets = selected ? b.moves({ square: selected, verbose: true }).map((m) => m.to) : []
  $('board').replaceChildren()
  for (let i = 0; i < 64; i++) {
    const j = flip ? 63 - i : i,
      file = 'abcdefgh'[j % 8],
      rank = 8 - Math.floor(j / 8)
    const sq = file + rank,
      p = b.get(sq),
      btn = document.createElement('button')
    btn.className = [
      ((j % 8) + rank) % 2 ? 'dark' : '',
      selected === sq ? 'picked' : '',
      targets.includes(sq) ? 'target' : '',
      f.prev?.includes(sq) ? 'last' : '',
    ].join(' ')
    btn.setAttribute('aria-label', sq + (p ? ' ' + p.color + p.type : ''))
    btn.dataset.square = sq
    btn.innerHTML =
      (p ? piece(p) : '') +
      (i % 8 === 0 ? '<span class="rank">' + rank + '</span>' : '') +
      (i >= 56 ? '<span class="file">' + file + '</span>' : '')
    btn.onclick = () => {
      if (targets.includes(sq)) {
        let promotion = 'q'
        if (b.get(selected).type === 'p' && (rank === 8 || rank === 1)) {
          promotion = prompt(t('Terfi (q, r, b, n)', 'Promote (q, r, b, n)'), 'q')?.toLowerCase()
          if (!['q', 'r', 'b', 'n'].includes(promotion)) return
        }
        advance({ from: selected, to: sq, promotion })
      } else {
        selected = b.get(sq)?.color === b.turn() && selected !== sq ? sq : null
        board()
      }
    }
    $('board').append(btn)
  }
  arrow()
}
function arrow(move) {
  $('arrows').replaceChildren()
  if (!move) return
  const point = (s) => {
    const x = 50 + 100 * 'abcdefgh'.indexOf(s[0]),
      y = 850 - 100 * Number(s[1])
    return flip ? [800 - x, 800 - y] : [x, y]
  }
  const [x, y] = point(move.from),
    [u, v] = point(move.to)
  $('arrows').innerHTML =
    '<defs><marker id="tip" orient="auto" markerWidth="4" markerHeight="4" refX="3" refY="2"><path d="M0 0 4 2 0 4Z" fill="#008e80"/></marker></defs><path d="M' +
    x +
    ' ' +
    y +
    'L' +
    u +
    ' ' +
    v +
    '" stroke="#008e80" stroke-width="13" opacity=".8" marker-end="url(#tip)"/>'
}
function advance(move, line) {
  const b = new Chess(state().fen),
    m = b.move(move)
  const example = index === 0 ? examples[sample] : null
  const played = example?.san === m.san ? example.reply : null
  const f = {
    fen: b.fen(),
    prev: [m.from, m.to],
    san: m.san,
    cp: played ? played.cp : (line?.cp ?? null),
    lines: played ? [played] : [],
    record: !!played,
    approx: !!line && !played,
  }
  frames.splice(++index, Infinity, f)
  render()
  // Choosing a line on a stacked layout can otherwise leave the new position off screen.
  if ($('board').getBoundingClientRect().top < -10) $('top').scrollIntoView({ block: 'start' })
}
let share = null
let copyTimer
function meter() {
  const bar = $('meter')
  bar.style.visibility = share === null ? 'hidden' : 'visible'
  bar.setAttribute('aria-hidden', String(share === null))
  bar.classList.toggle('reverse', flip)
  if (share === null) return
  bar.firstElementChild.style.height = share * 100 + '%'
  bar.setAttribute('aria-valuenow', Math.round(share * 100))
  bar.title =
    t(
      'Beyazın beklenen puanı (galibiyet + yarım beraberlik) ',
      'White expected score (win + half a draw) ',
    ) + share.toFixed(2).replace('.', t(',', '.'))
}
function widget() {
  share = null
  meter()
  const f = state(),
    e = document.createElement('zeta-engine')
  const intro = f.record && index === 0 ? desc[sample][tr ? 0 : 1] : ''
  for (const [k, v] of Object.entries({
    fen: f.fen,
    cp: f.cp ?? '',
    lang: t('tr', 'en'),
    'white-seconds': clocks[0],
    'black-seconds': clocks[1],
    intro,
  }))
    e.setAttribute(k, v)
  e.setAttribute('theme', 'night')
  e.clockInputs = clockInputs
  e.addEventListener('zeta-unavailable', () => {
    share = null
    meter()
  })
  e.addEventListener('zeta-change', ({ detail }) => {
    clocks = [detail.whiteSeconds, detail.blackSeconds]
    share = detail.whiteScore
    meter()
    players()
  })
  $('widget').replaceChildren(e)
}
function lines() {
  const f = state(),
    a = examples[sample]
  $('sf').textContent = f.record
    ? 'Stockfish 19'
    : f.lines.length
      ? 'Stockfish 18 Lite'
      : t('Konumu değerlendir', 'Evaluate position')
  $('depth').textContent = f.lines.length
    ? t('Derinlik ', 'Depth ') + (f.record ? 18 : f.lines[0].depth)
    : ''
  $('variations').replaceChildren()
  for (const line of f.lines) {
    const btn = document.createElement('button'),
      b = new Chess(f.fen)
    const m = b.move(line.moves.replace(/^\d+\.+\s*/, '').split(' ')[0])
    btn.className = 'line'
    const score = document.createElement('strong')
    score.textContent = line.cp === null ? 'M' + line.mate : cpText(line.cp)
    const sequence = document.createElement('span')
    sequence.textContent = line.moves
    btn.append(score, sequence)
    btn.title = t('İlk hamleyi oyna', 'Play the first move')
    btn.onmouseenter = btn.onfocus = () => arrow(m)
    btn.onmouseleave = btn.onblur = () => arrow()
    btn.onclick = () => advance(m.san, line)
    $('variations').append(btn)
  }
  const story = $('story')
  story.replaceChildren()
  const p = document.createElement('p')
  if (a && index === 0) {
    p.textContent = desc[sample][tr ? 0 : 1]
    const play = document.createElement('button'),
      link = document.createElement('a')
    play.className = 'blue'
    play.innerHTML = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4v16l13-8z"/></svg>'
    play.append(t('Oynananı göster', 'Play game move') + ' · ' + a.san)
    play.onclick = () => advance(a.san)
    link.href = a.url
    link.textContent = t('Parti kaydı', 'Game record')
    link.target = '_blank'
    link.rel = 'noopener'
    link.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg>')
    const actions = document.createElement('div')
    actions.className = 'controls'
    actions.append(play, link)
    story.append(p, actions)
  } else {
    p.textContent = f.record
      ? t('Oynanan hamle ', 'Game move ') +
        f.san +
        ' · ' +
        cpText(a.lines[0].cp) +
        ' → ' +
        cpText(f.cp) +
        '. ' +
        t(
          'Karşılaştırma için başlangıç saatleri korunuyor.',
          'Original clocks are held fixed for comparison.',
        )
      : t(
          'Motor puanını gir veya Stockfish’i tarayıcıda çalıştır. Konum analiz için dışarı gönderilmez.',
          'Enter a score or run Stockfish in the browser. No position is sent to an analysis service.',
        )
    story.append(p)
  }
}
function render() {
  request?.abort()
  selected = null
  locale()
  players()
  board()
  widget()
  lines()
  const f = state()
  $('cp').value = f.cp === null ? '' : (f.cp / 100).toFixed(2)
  $('back').disabled = !index
  $('forward').disabled = index === frames.length - 1
  $('analyse').disabled = new Chess(f.fen).isGameOver()
  $('engineTools').hidden = !!f.record
  $('status').textContent = f.approx
    ? t(
        'Önceki varyantın puanı. Yeni konum için tekrar hesaplayabilirsin.',
        'Previous line score. Recalculate to refresh.',
      )
    : ''
  $('hint').textContent = ''
  $('instructions').textContent = t(
    'Dikey çubuk beyazın beklenen puanını gösterir. Saati değiştirmek için süreye dokun. Taşa ve hedef kareye dokunarak oyna veya bir varyantın ilk hamlesini dene. Hamle yapınca saatler değişmez.',
    'The vertical bar shows White’s expected score. Select a clock to edit it. Choose a piece and a square or select a line to play its first move. Clocks stay fixed in variations.',
  )
}
$('analyse').onclick = async () => {
  const ctrl = (request = new AbortController()),
    f = state()
  $('analyse').disabled = true
  $('status').textContent = t('Stockfish çalışıyor…', 'Running Stockfish…')
  try {
    const result = await analyse(f.fen, ctrl.signal)
    if (ctrl.signal.aborted) return
    Object.assign(f, { lines: result, cp: result[0].cp, approx: false })
    render()
    if (f.cp === null)
      $('status').textContent = t('Zorunlu mat. Olasılık gösterilmiyor.', 'Forced mate. No forecast.')
  } catch {
    if (!ctrl.signal.aborted) {
      $('status').textContent = t(
        'Motor açılamadı. Puanı elle girebilirsin.',
        'Engine unavailable. Enter a score manually.',
      )
      $('analyse').disabled = false
    }
  }
}
$('cp').oninput = () => {
  request?.abort()
  const x = $('cp').valueAsNumber
  state().cp = Number.isFinite(x) ? Math.round(100 * x) : null
  $('analyse').disabled = new Chess(state().fen).isGameOver()
  $('status').textContent = t('Elle girilen puan kullanılıyor.', 'Using your manual score.')
  widget()
}
$('game').onchange = () => fresh(Number($('game').value))
$('lang').onclick = () => {
  tr = !tr
  render()
}
$('flip').onclick = () => {
  flip = !flip
  board()
  players()
  meter()
}
$('reset').onclick = () => {
  if (sample >= 0) fresh(sample)
  else {
    index = 0
    clocks = [120, 120]
    render()
  }
}
$('back').onclick = () => {
  if (index) {
    index--
    render()
  }
}
$('forward').onclick = () => {
  if (index + 1 < frames.length) {
    index++
    render()
  }
}
function modal(kind) {
  operation = kind
  const e = kind === 'embed'
  $('caption').textContent = e ? t('Siteye ekle', 'Embed Zeta Engine') : t('FEN ile aç', 'Open a FEN')
  $('explain').textContent = e
    ? t(
        'Bu kodu HTML sayfana ekle. Puan beyaz açısından santipiyon, süreler saniyedir.',
        'Paste into your HTML. Score in White centipawns, clocks in seconds.',
      )
    : t(
        'Altı alanlı FEN gir. Motor puanını sonraki adımda seç. Saatler örnek olarak 02:00 ile başlar.',
        'Use a six-field FEN. Set the score next. Both clocks start at a hypothetical 02:00.',
      )
  $('entry').readOnly = e
  $('entry').value = e
    ? '<script type="module" src="https://zetastudioyazilim.github.io/ZetaEngine/element.js"></script>\n<zeta-engine theme="night" lang="' +
      t('tr', 'en') +
      '" fen="' +
      state().fen +
      '" cp="' +
      (state().cp ?? '') +
      '" white-seconds="' +
      clocks[0] +
      '" black-seconds="' +
      clocks[1] +
      '"></zeta-engine>'
    : state().fen
  $('submit').textContent = e ? t('Kodu kopyala', 'Copy code') : t('Konumu aç', 'Open position')
  $('error').textContent = ''
  $('modal').showModal()
  $('entry').select()
}
$('fen').onclick = () => modal('fen')
$('embed').onclick = () => modal('embed')
$('close').onclick = () => $('modal').close()
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(state().fen)
    $('hint').textContent = t('FEN kopyalandı.', 'FEN copied.')
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      $('hint').textContent = ''
    }, 2000)
  } catch {
    modal('fen')
  }
}
$('form').onsubmit = async (ev) => {
  ev.preventDefault()
  if (operation === 'embed') {
    try {
      await navigator.clipboard.writeText($('entry').value)
      $('submit').textContent = t('Kopyalandı', 'Copied')
    } catch {
      $('entry').select()
      $('error').textContent = t('Kodu seçip kopyala.', 'Select and copy the snippet.')
    }
    return
  }
  try {
    const raw = $('entry').value.trim().replace(/\s+/g, ' ')
    if (
      raw.length > 128 ||
      raw.split(' ').length !== 6 ||
      !/^[pnbrqkPNBRQK1-8/]+ [bw] (?:-|K?Q?k?q?) (?:-|[a-h][36]) [0-9]+ [1-9][0-9]{0,4}$/.test(raw)
    )
      throw Error()
    const b = new Chess(raw),
      pieces = b.board().flat().filter(Boolean)
    if (
      pieces.length > 32 ||
      b.isAttacked(pieces.find((p) => p.type === 'k' && p.color !== b.turn()).square, b.turn())
    )
      throw Error()
    frames = [{ fen: b.fen(), cp: null, lines: [] }]
    clocks = [120, 120]
    index = 0
    sample = -1
    render()
    $('modal').close()
  } catch {
    $('error').textContent = t('Geçerli bir FEN gir.', 'Enter a valid FEN.')
  }
}
fresh(0)
