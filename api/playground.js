// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { sample, pair, version } from './contract.js'

export const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zeta Engine API · GM 15+10</title><link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
:root{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#141d33;--blue:#093fc1;--edge:#dbe3f0;--muted:#50617d;--pale:#f2f6fd;font-variant-numeric:tabular-nums}
body,h1,h2,p,pre{margin:0}
main,nav,footer{width:min(1120px,92%);margin:auto}
header{border-bottom:1px solid var(--edge)}
nav,.row,footer,.tabs,.brand,.tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
nav,.row,footer{justify-content:space-between}
nav{min-height:74px;padding:14px 0}
.brand{font-weight:730;letter-spacing:-.8px;font-size:1.32rem;gap:9px}
.brand small,.tag{background:#ebf1ff;color:var(--blue);font-size:.78rem;letter-spacing:.7px;padding:3px 7px;border-radius:4px;font-weight:700}
.tools{gap:20px}
a{color:var(--blue);text-underline-offset:4px;font-size:.93rem}
.tools a,.brand{text-decoration:none;color:inherit}
.tools a:hover{text-decoration:underline}
button,input,textarea{background:white;color:inherit;font:inherit;border:1px solid var(--edge);border-radius:6px;padding:9px 11px;min-width:0}
button{font-size:.9rem;font-weight:600;cursor:pointer;line-height:1.35}
button:hover{border-color:var(--blue);color:var(--blue)}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #9ab8fa;outline-offset:2px}
button:disabled{opacity:.6}
.intro{margin:34px 0 25px}
h1{font-size:clamp(1.9rem,4vw,2.5rem);line-height:1.2;letter-spacing:-1.6px;margin:7px 0 8px}
p,.muted{color:var(--muted)}
h2{font-size:1.2rem;letter-spacing:-.5px;line-height:1.35}
small,footer,footer a,summary{font-size:.875rem;color:var(--muted)}
section{border:1px solid var(--edge);border-radius:10px;padding:21px;min-width:0}
.layout{display:grid;grid-template-columns:1fr 1.06fr;gap:20px;align-items:start}
.tabs{gap:3px;background:var(--pale);padding:4px;border-radius:7px}
.tabs button{padding:6px 11px;border:none}
.tabs button:not([aria-pressed=true]){color:var(--muted);background:transparent}
.tabs button[aria-pressed=true]{color:var(--blue);box-shadow:0 1px 3px #12264620}
.address{margin:18px 0;display:flex;align-items:center;gap:10px;padding:11px 13px;background:var(--pale);border-radius:6px;color:var(--blue)}
.address button{margin-left:auto;padding:5px 8px}
code,pre,textarea,input{font: .9rem/1.55 ui-monospace,SFMono-Regular,Consolas,monospace}
input,textarea{display:block;resize:vertical;width:100%;margin-top:5px;color:#17253c}
textarea{overflow-wrap:anywhere}
label{font-size:.9rem;font-weight:550}
.fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 10px}
.submit{margin-top:20px;background:var(--blue);color:white;border-color:var(--blue);width:100%;font-size:1rem;padding:12px}
.submit:hover{background:#002d91;color:white}
#example{margin:12px 0 0;display:block}
#result{min-width:0;margin-top:19px}
.card{margin-top:16px}
.graph{display:flex;border-radius:4px;height:12px;overflow:hidden;margin:9px 0 10px;background:#d9e2f2}
.graph span:first-child{background:var(--blue)}.graph span:last-child{background:#141d33}
.stats{display:flex;justify-content:space-between}
.stats strong{font-size:1.9rem;letter-spacing:-1px;display:block;line-height:1.2}
.stats div:first-child strong,.risk b{color:var(--blue)}.stats div:nth-child(2){text-align:center}.stats div:last-child{text-align:right}
.risk{font-size:.94rem;border-bottom:1px solid var(--edge);padding:4px 0 14px;margin-bottom:10px}
.risk b{font-size:1.22rem}
#status{font:500 .89rem ui-monospace,monospace;color:var(--blue)}
details{margin-top:12px}
summary{cursor:pointer;padding:4px 0;font-weight:550}
pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#121d36;color:#ebf1ff;margin-top:13px;border-radius:7px;padding:17px;font-size:.87rem;max-height:450px;overflow:auto}
#usage{margin-top:20px}
#usage .row{gap:14px}
#usage h2{margin-right:auto}
footer{padding:22px 0 35px;gap:8px}
[hidden]{display:none!important}
@media(max-width:800px){.layout{grid-template-columns:1fr}section{padding:16px}main,nav,footer{max-width:600px}.intro{margin:24px 0 20px}.tools{gap:12px}.tabs button{font-size:.85rem}.fields{gap:8px}.fields label{font-size:.85rem}.brand{font-size:1.15rem}#usage h2{width:100%}}
@media(max-width:500px){.tools a:nth-child(2){display:none}.tabs button{padding:6px 8px}.brand{gap:6px}.tools{gap:8px}.tools a{font-size:.86rem}.tools button{padding:6px}.address{padding:8px;gap:6px}.row{gap:9px}#usage .row{gap:8px}.fields{grid-template-columns:1fr 1fr}.fields label:first-child{grid-column:1/-1}.stats strong{font-size:1.55rem}}
</style><script defer src="/playground.js"></script></head>
<body><header><nav><a href="./" class="brand"><svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#073ec3"/><path fill="white" d="M8 8h25L18 26h14v6H6l15-18H8z"/><path fill="#98c1ff" d="M27 16h6v6h-6zM7 18h6v6H7z"/></svg>Zeta Engine <small>API</small></a>
<div class="tools"><a href="/openapi.json">OpenAPI</a><a href="https://github.com/ZetaStudioYazilim/ZetaEngine">GitHub</a><button id="lang">TR</button></div></nav></header>
<main><div class="intro"><small>GM 15+10 &nbsp; / &nbsp; v${version}</small>
<h1 data-tr="Zeta API’yi dene">Try the Zeta API</h1>
<p data-tr="Motor puanını ve saatleri gir. Sonucu kontrol et, isteği kendi uygulamana kopyala.">Enter an evaluation and both clocks. Check the result and copy the request into your app.</p></div>
<div class="layout">
<section><div class="row"><h2 data-tr="İstek">Request</h2><div class="tabs" id="modes"><button aria-pressed="true" data-tr="Tek konum">Single</button><button aria-pressed="false" data-tr="Saatleri karşılaştır">Compare clocks</button></div></div>
<div class="address"><b>POST</b><code id="endpoint">/v1/estimate</code><button id="url" data-tr="URL’yi kopyala">Copy URL</button></div>
<form id="send">
<label>FEN<textarea id="fen" rows="2" required maxlength="128" spellcheck="false"></textarea></label>
<div class="fields">
<label><span data-tr="Beyaz puanı (cp)">White score (cp)</span><input type="number" id="cp" min="-400" max="400" required></label>
<label><span data-tr="Beyaz (sn)">White (s)</span><input type="number" id="w" min="0.01" step="any" required></label>
<label><span data-tr="Siyah (sn)">Black (s)</span><input type="number" id="b" min="0.01" step="any" required></label>
</div>
<label id="second" hidden><span data-tr="İkinci senaryoda siyah (sn)">Black in second scenario (s)</span><input id="b2" type="number" min="0.01" step="any"></label>
<small id="example" data-tr="1 piyon = 100 cp. Puan her zaman beyaz açısından. 11–56. hamleler ve ±400 cp arası.">1 pawn = 100 cp. Use White’s perspective on either turn. Moves 11–56, within ±400 cp.</small>
<button class="submit" data-tr="İsteği gönder">Send request</button>
</form></section>
<section><div class="row"><h2 data-tr="Yanıt">Response</h2><span id="status" role="status"></span></div>
<div id="result"></div>
<small id="note" data-tr="Risk, sıradaki hamlede en az 80 cp kayıp olasılığıdır. İstanbul örnekleminde ortalama tahmin %6,3, gerçekleşen %9,5 oldu.">Risk means a drop of at least 80 cp on this move. In Istanbul, average predicted risk was 6.3% versus 9.5% observed.</small>
<details id="details"><summary data-tr="JSON yanıtını göster">View JSON response</summary><pre id="raw"></pre></details></section></div>
<section id="usage"><div class="row"><h2 data-tr="Uygulamana ekle">Use in your app</h2><div class="tabs" id="langs"><button aria-pressed="true">cURL</button><button>JavaScript</button><button>Python</button></div>
<button id="copy" data-tr="Kopyala">Copy</button></div><pre id="snippet"></pre>
</section></main>
<footer><span data-tr="Zeta Engine için ZetaChess’e ve Zeta Studio Yazılım’a teşekkürler.">Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.</span><a href="https://github.com/ZetaStudioYazilim/ZetaEngine/blob/main/SOURCES.md">Lichess · CC BY-SA 4.0</a><a href="https://github.com/ZetaStudioYazilim/ZetaEngine/issues" data-tr="Geri bildirim">Feedback</a></footer></body></html>`

function playground(initial, alternate) {
  const $ = (id) => document.getElementById(id)
  let tr = navigator.language.startsWith('tr')
  let compare = false,
    lang = 0,
    latest,
    sequence = 0
  const t = (a, b) => (tr ? a : b)
  const names = [...document.querySelectorAll('[data-tr]')].map((el) => [el, el.textContent])
  $('fen').value = initial.fen
  $('cp').value = initial.cp
  $('w').value = initial.whiteSeconds
  $('b').value = initial.blackSeconds
  $('b2').value = alternate
  const url = () => location.origin + $('endpoint').textContent
  function input() {
    const p = {
      fen: $('fen').value.trim().replace(/\s+/g, ' '),
      cp: $('cp').valueAsNumber,
      whiteSeconds: $('w').valueAsNumber,
      blackSeconds: $('b').valueAsNumber,
    }
    return compare ? { positions: [p, { ...p, blackSeconds: $('b2').valueAsNumber }] } : p
  }
  function snippet() {
    const data = JSON.stringify(input(), null, 2)
    const endpoint = url()
    const snippets = [
      "curl -sS '" +
        endpoint +
        "' \\\n  -H 'Content-Type: application/json' \\\n  --data '" +
        data.replaceAll("'", "'\\''") +
        "'",
      "const response = await fetch('" +
        endpoint +
        "', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(" +
        data.replaceAll('\n', '\n  ') +
        ')\n})\nconst body = await response.json()\nif (!response.ok) throw new Error(body.error.message)\nconsole.log(body)',
      'import json\nfrom urllib.request import Request, urlopen\n\npayload = ' +
        data.replace(/: null([,\n])/g, ': None$1') +
        '\nrequest = Request("' +
        endpoint +
        '", data=json.dumps(payload).encode(),\n                  headers={"Content-Type": "application/json"})\nwith urlopen(request, timeout=10) as response:\n    print(json.load(response))',
    ]
    $('snippet').textContent = snippets[lang]
  }
  const percent = (x) =>
    new Intl.NumberFormat(tr ? 'tr-TR' : 'en-US', {
      style: 'percent',
      maximumFractionDigits: 1,
    }).format(x)
  function draw() {
    $('result').replaceChildren()
    $('details').hidden = !latest
    $('note').hidden = !latest?.body?.meta
    if (!latest) {
      $('status').textContent = t('Göndermeye hazır', 'Ready to send')
      return
    }
    const { body, status, ms, input: sent } = latest
    $('raw').textContent = JSON.stringify(body, null, 2)
    $('status').textContent = status + ' · ' + ms + ' ms'
    $('details').open = !!body.error
    if (body.error) {
      $('result').textContent = body.error.message
      return
    }
    for (const [i, r] of (body.results || [body]).entries()) {
      const card = document.createElement('div')
      card.className = 'card'
      const labels = tr ? ['Beyaz', 'Beraberlik', 'Siyah'] : ['White', 'Draw', 'Black']
      const probs = [r.whiteWin, r.draw, r.blackWin]
      if (body.results) {
        const title = document.createElement('small')
        title.textContent = t('Siyah ', 'Black ') + sent.positions[i].blackSeconds + t(' sn', ' s')
        card.append(title)
      }
      const stats = document.createElement('div'),
        graph = document.createElement('div')
      stats.className = 'stats'
      graph.className = 'graph'
      for (const [index, p] of probs.entries()) {
        const item = document.createElement('div'),
          label = document.createElement('small'),
          num = document.createElement('strong')
        label.textContent = labels[index]
        num.textContent = percent(p)
        item.append(label, num)
        stats.append(item)
        const segment = document.createElement('span')
        segment.style.width = p * 100 + '%'
        graph.append(segment)
      }
      const risk = document.createElement('div'),
        value = document.createElement('b')
      risk.className = 'row risk'
      value.textContent = percent(r.lossRisk)
      risk.append(labels[r.turn === 'w' ? 0 : 2] + t(' · Hamle riski', ' · Move risk'), value)
      card.append(stats, graph, risk)
      $('result').append(card)
    }
  }
  function localize() {
    document.documentElement.lang = t('tr', 'en')
    for (const [node, en] of names) node.textContent = t(node.dataset.tr, en)
    $('lang').textContent = t('EN', 'TR')
    draw()
  }
  function reset() {
    sequence++
    latest = null
    $('send').querySelector('button').disabled = false
    snippet()
    draw()
  }
  async function send() {
    const serial = ++sequence,
      start = performance.now(),
      data = input()
    $('send').querySelector('button').disabled = true
    $('status').textContent = t('Hesaplanıyor…', 'Estimating…')
    try {
      const res = await fetch(url(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      })
      const body = await res.json()
      if (serial !== sequence) return
      latest = { body, status: res.status, ms: Math.round(performance.now() - start), input: data }
      draw()
    } catch {
      if (serial === sequence) {
        latest = null
        draw()
        $('status').textContent = t('Bağlantı hatası', 'Connection failed')
      }
    } finally {
      if (serial === sequence) $('send').querySelector('button').disabled = false
    }
  }
  $('send').oninput = reset
  $('send').onsubmit = (e) => {
    e.preventDefault()
    send()
  }
  $('lang').onclick = () => {
    tr = !tr
    localize()
  }
  function tabs(id, callback) {
    const buttons = [...$(id).children]
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
          callback(i)
        }),
    )
  }
  tabs('langs', (i) => {
    lang = i
    snippet()
  })
  tabs('modes', (i) => {
    compare = !!i
    $('endpoint').textContent = compare ? '/v1/batch' : '/v1/estimate'
    $('second').hidden = !compare
    $('b2').disabled = !compare
    $('b2').required = compare
    reset()
  })
  function copy(id, get) {
    const button = $(id)
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(get())
        button.textContent = t('Kopyalandı', 'Copied')
        setTimeout(() => {
          const en = names.find(([node]) => node === button)[1]
          button.textContent = t(button.dataset.tr, en)
        }, 1300)
      } catch {
        window.prompt(t('Kopyala', 'Copy'), get())
      }
    }
  }
  copy('copy', () => $('snippet').textContent)
  copy('url', url)
  localize()
  snippet()
  send()
}
export const script =
  '(' +
  playground.toString() +
  ')(' +
  JSON.stringify(sample) +
  ',' +
  pair.positions[1].blackSeconds +
  ');'
