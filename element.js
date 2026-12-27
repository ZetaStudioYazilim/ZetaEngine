// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { estimate, credit } from './zeta.js'
const css = /* CSS */ `
:host{
  --ink:#142547;--sub:#4e627e;--rule:#ccd8e9;--soft:#eef4fd;
  --accent:#0865bb;--warn:#9e5111;--bar1:#5e87ec;--bar2:#b1bfe0;--bar3:#087979;
  display:block;container-type:inline-size;color:var(--ink);font:15px/1.42 Inter,system-ui,sans-serif;
  font-variant-numeric:tabular-nums
}
:host([theme="night"]){
  --ink:#f5f8ff;--sub:#bdcdea;--rule:#aecaff35;--soft:#0c1d40;
  --accent:#53eddb;--warn:#ffd07c;--bar1:#f3f7ff;--bar2:#859bee;--bar3:#00d8c6;
  color-scheme:dark;background:linear-gradient(135deg,#192f67,#0d1b40);border-radius:18px;padding:18px;
}
:host([theme="night"][data-board]){background:none;padding:0}
*{box-sizing:border-box}
button,input{color:inherit;font:inherit;font-variant-numeric:tabular-nums}
button{display:inline-flex;justify-content:center;align-items:center;gap:7px;min-height:36px;padding:6px 11px;cursor:pointer;border-radius:10px;border:1px solid var(--rule);background:var(--soft);font-size:14px;font-weight:620}
button:hover,button.on{color:var(--accent);border-color:var(--accent)}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
svg{flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px}
.flex,h2,.pick,.risk,.stats small,.pick span{display:flex;align-items:center;gap:8px}
.flex{justify-content:space-between;flex-wrap:wrap}
h2{font-size:19px;line-height:1.25;letter-spacing:-.55px;margin:0;font-weight:710}
h2 svg{color:var(--accent);width:22px;height:22px}
.audio{color:var(--accent);background:transparent;border-color:color-mix(in srgb,var(--accent) 35%,transparent);font-size:13px;min-height:34px}
.audio:hover,.audio[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 12%,transparent)}
small,.note,.credit,.pick span{font-size:13px;color:var(--sub);font-weight:480}
.stats,.clocks{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.stats{margin:16px 0 11px}
.stats div{display:grid;justify-items:start;gap:3px}
.stats div:nth-child(2){justify-items:center}
.stats div:last-child{justify-items:end}
.stats small{font-size:14px;gap:7px;font-weight:540}
.stats small::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--color)}
strong{font-size:clamp(26px,8cqi,36px);letter-spacing:-1.45px;line-height:1.1;font-weight:725}
.stats div:last-child strong{color:var(--accent)}
.track{display:flex;overflow:hidden;border-radius:9px;height:11px}
.track span{background:var(--color)}
.track span+span{box-shadow:inset 3px 0 var(--soft)}
.clocks{grid-template-columns:1fr 1fr;margin:14px 0 0}
.clocks label{background:var(--soft);border-radius:10px;padding:9px 11px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px}
.clocks input{width:6ch;text-align:right;font-size:18px;font-weight:660;background:transparent;border:0;padding:0}
.risk{gap:16px;margin:18px 0 0;padding:15px 0;border-top:1px solid var(--rule)}
.gauge{position:relative;flex:none;width:82px;text-align:center;color:var(--warn)}
.gauge svg{width:100%;display:block;height:auto;stroke-width:7}
.gauge b{position:absolute;bottom:1px;inset-inline:0;font-size:20px;line-height:1.2;letter-spacing:-.6px}
.risk h3{display:inline;font-size:16px;letter-spacing:-.33px;margin:0;line-height:1.4}
.note{line-height:1.4}

summary{list-style:none;line-height:1;display:inline-flex;align-items:center;vertical-align:middle;cursor:pointer;color:var(--sub);padding:3px 6px;position:relative;top:-1px}
summary::-webkit-details-marker{display:none}
summary:hover{color:var(--accent)}
details{display:inline}
details p{margin:5px 0 8px;font-size:13px;font-weight:460;color:var(--sub)}
.pick{flex-wrap:wrap;gap:6px;border-top:1px solid var(--rule);padding-top:13px}
.pick span{margin-right:auto;gap:6px}
.pick [data-time="0"]{padding:6px;width:36px}
.credit{margin-top:14px;font-size:12px}
a{color:inherit}
.spoken,.error{margin:14px 0;font-size:14px}
.error{color:var(--warn)}
[hidden]{display:none!important}
@container (max-width:405px){
 .pick{gap:5px}
 .pick span{font-size:12px}
 .pick button{font-size:13px;padding:5px 7px}
 .risk{gap:10px}
 .gauge{width:70px}
 .gauge b{font-size:18px}
 .stats small{font-size:13px}
 h2{font-size:17px}
 .audio{padding:6px 8px}
}
@container (max-width:345px){
 .pick{display:grid;grid-template-columns:repeat(3,1fr) auto}
 .pick span{grid-column:1/-1}
 .pick button{min-height:39px}
 .stats small{gap:4px}
 .flex{gap:6px}
 h2 svg{display:none}
 h2{font-size:16px}
}
@media(min-width:961px) and (max-height:859px){
 :host([data-board]) .stats{margin:9px 0 8px}
 :host([data-board]) strong{font-size:31px}
 :host([data-board]) .risk{margin-top:12px;padding:10px 0}
 :host([data-board]) .pick{padding-top:10px}
}
@media(pointer:coarse){button,.audio{min-height:40px}.pick [data-time="0"]{width:40px}}
`
export const clock = (value) => {
  const s = Math.round(value)
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
function seconds(value) {
  if (/^\d{1,2}:[0-5]\d$/.test(value)) {
    const [minutes, secs] = value.split(':').map(Number)
    return minutes * 60 + secs
  }
  return Number(value)
}
const pct = (p, tr) => (tr ? '%' + Math.round(p * 100) : Math.round(p * 100) + '%')
export class ZetaEngine extends HTMLElement {
  static observedAttributes = ['fen', 'cp', 'white-seconds', 'black-seconds', 'lang']
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }
  connectedCallback() {
    this.render()
  }
  disconnectedCallback() {
    this.stop()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render()
  }
  stop() {
    if (this.speaking) {
      this.speaking = false
      window.speechSynthesis?.cancel()
    }
  }
  render() {
    this.stop()
    const root = this.shadowRoot
    const tr = this.getAttribute('lang') === 'tr'
    const t = (a, b) => (tr ? a : b)
    const get = (k) => this.getAttribute(k)
    const s = {
      fen: get('fen'),
      cp: get('cp')?.trim() ? Number(get('cp')) : NaN,
      whiteSeconds: Number(get('white-seconds')),
      blackSeconds: Number(get('black-seconds')),
    }
    const [white, black, draw] = tr ? ['Beyaz', 'Siyah', 'Beraberlik'] : ['White', 'Black', 'Draw']
    const side = s.fen?.split(/\s+/)[1] === 'w' ? white : black
    // The demo places the same two controls by the players, in White/Black order.
    const inBoard = !!this.clockInputs
    this.toggleAttribute('data-board', inBoard)
    const clockFields = [white, black]
      .map(
        (name, i) =>
          `<label>
        <small>${name} · ${t('dk:sn', 'mm:ss')}</small>
        <input aria-label="${name}" maxlength="5" value="${clock(i ? s.blackSeconds : s.whiteSeconds)}">
      </label>`,
      )
      .join('')
    const resetClocks = t('Saatleri sıfırla', 'Reset clocks')
    const attribution = `<div class="credit">
      ${tr ? 'Zeta Engine için ZetaChess’e ve Zeta Studio Yazılım’a teşekkürler.' : credit}
      <a href="https://github.com/ZetaStudioYazilim/ZetaEngine/blob/main/SOURCES.md" target="_blank" rel="noopener">Lichess · CC BY-SA 4.0</a>
    </div>`
    root.innerHTML = `
      <style>${css}</style>
      <div class="flex">
        <h2>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="3.4" d="M4 19v-6m7.5 6V4M19 19V9"/></svg>
          ${t('Sonuç olasılıkları', 'Game probabilities')}
        </h2>
        <button class="audio">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>
          <span>${t('Anlat', 'Listen')}</span>
        </button>
      </div>
      ${inBoard ? '' : `<div class="clocks">${clockFields}</div>`}
      <div aria-live="polite" id="out"></div>
      <div class="pick">
        <span>
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
          ${side === white ? t('Beyazın süresi', 'White’s clock') : t('Siyahın süresi', 'Black’s clock')}
        </span>
        ${[15, 30, 120].map((n) => `<button data-time="${n}">${clock(n)}</button>`).join('')}
        <button data-time="0" title="${resetClocks}" aria-label="${resetClocks}">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/></svg>
        </button>
      </div>
      ${inBoard ? '' : attribution}`
    const audio = root.querySelector('.audio'),
      label = audio.querySelector('span'),
      out = root.querySelector('#out')
    const inputs = this.clockInputs || [...root.querySelectorAll('input')]
    const buttons = [...root.querySelectorAll('[data-time]')]
    let speech
    function reset() {
      audio.setAttribute('aria-pressed', 'false')
      label.textContent = t('Anlat', 'Listen')
    }
    const update = () => {
      this.stop()
      reset()
      const current = {
        ...s,
        whiteSeconds: seconds(inputs[0].value),
        blackSeconds: seconds(inputs[1].value),
      }
      for (const button of buttons) {
        if (button.dataset.time === '0') continue
        const active =
          Number(button.dataset.time) === (side === white ? current.whiteSeconds : current.blackSeconds)
        button.classList.toggle('on', active)
        button.setAttribute('aria-pressed', String(active))
      }
      let r
      try {
        r = estimate(current)
      } catch (error) {
        const errors = {
          clocks: t('Süreyi 00:30 gibi gir.', 'Use a valid clock such as 00:30.'),
          score: t(
            '−4 ile +4 arasında bir motor puanı gerekli.',
            'Requires an evaluation between −4 and +4.',
          ),
          phase: t('Model 11–56. hamleleri kapsıyor.', 'Model covers moves 11–56.'),
          over: t('Oyun bitti.', 'Game over.'),
          forced: t('Tek yasal hamle var.', 'Only one legal move.'),
        }
        out.className = 'error'
        out.textContent = errors[error.message] || t('Konumu kontrol et.', 'Check the position.')
        this.dispatchEvent(new CustomEvent('zeta-unavailable'))
        audio.hidden = true
        return
      }
      out.className = ''
      audio.hidden = !window.speechSynthesis
      const freq = [r.whiteWin, r.draw, r.blackWin]
      const pc = freq.map((v) => Math.floor(v * 100))
      const order = pc.map((p, i) => [freq[i] * 100 - p, i]).sort((a, b) => b[0] - a[0])
      for (let i = 0; i < 100 - pc.reduce((a, b) => a + b); i++) pc[order[i][1]]++
      const text = pc.map((x) => pct(x / 100, tr))
      const risk = pct(r.lossRisk, tr)
      const riskTitle =
        side === white
          ? t('Beyazın hata riski', 'White’s move risk')
          : t('Siyahın hata riski', 'Black’s move risk')
      const note = t(
        'Bu hamlede konum puanının en az 0,80 piyon düşmesi.',
        'A drop of at least 0.80 pawns in this move’s evaluation.',
      )
      const info = t('Tahmin ne kadar güvenilir?', 'How reliable is this estimate?')
      const expanded = out.querySelector('details')?.open
      out.innerHTML = `
        <div class="stats">${[white, draw, black]
          .map(
            (n, i) =>
              `<div style="--color:var(--bar${i + 1})"><small>${n}</small><strong>${text[i]}</strong></div>`,
          )
          .join('')}</div>
        <div class="track" aria-hidden="true">${freq
          .map((v, i) => `<span style="--color:var(--bar${i + 1});width:${v * 100}%"></span>`)
          .join('')}</div>
        <div class="risk">
          <div class="gauge">
            <svg aria-hidden="true" viewBox="0 0 86 48">
              <path d="M5 43a38 38 0 0 1 76 0" stroke="var(--rule)"/>
              <path d="M5 43a38 38 0 0 1 76 0" pathLength="100" stroke-dasharray="${r.lossRisk * 100} 100"/>
            </svg>
            <b>${risk}</b>
          </div>
          <div>
            <h3>${riskTitle}</h3>
            <details ${expanded ? 'open' : ''}>
                <summary title="${info}" aria-label="${info}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/></svg></summary>
                <p>${t('İstanbul örnekleminde model riski düşük tahmin etti. Tahmin %6,3, gerçekleşen %9,5.', 'Risk was underestimated in Istanbul. Predicted 6.3%, observed 9.5%.')}</p>
            </details>
            <div class="note">${note}</div>
          </div>
        </div>`
      speech = tr
        ? 'Sıra ' +
          (side === white ? 'beyazda' : 'siyahta') +
          '. Beyazın kazanma şansı yüzde ' +
          pc[0] +
          ', beraberlik yüzde ' +
          pc[1] +
          ', siyahın kazanma şansı yüzde ' +
          pc[2] +
          '. Bu hamlede en az sıfır virgül sekiz piyon kaybetme riski yaklaşık yüzde ' +
          Math.round(100 * r.lossRisk) +
          '.'
        : side +
          ' to move. White wins ' +
          text[0] +
          ', draw ' +
          text[1] +
          ', Black wins ' +
          text[2] +
          '. The estimated chance of losing at least zero point eight pawns on this move is ' +
          risk +
          '.'
      this.dispatchEvent(
        new CustomEvent('zeta-change', { detail: { ...current, ...r }, bubbles: true, composed: true }),
      )
    }
    inputs.forEach((el) => {
      el.onchange = update
      el.onfocus = () => el.select()
      el.onkeydown = (e) => {
        if (e.key === 'Enter') el.blur()
      }
    })
    buttons.forEach(
      (btn) =>
        (btn.onclick = () => {
          const n = Number(btn.dataset.time)
          if (n) inputs[side === white ? 0 : 1].value = clock(n)
          else {
            inputs[0].value = clock(s.whiteSeconds)
            inputs[1].value = clock(s.blackSeconds)
          }
          update()
        }),
    )
    audio.onclick = () => {
      if (this.speaking) {
        this.stop()
        reset()
        return
      }
      const u = new SpeechSynthesisUtterance((this.getAttribute('intro') || '') + ' ' + speech)
      u.lang = tr ? 'tr-TR' : 'en-US'
      u.onend = () => {
        this.speaking = false
        reset()
      }
      u.onerror = () => {
        this.speaking = false
        reset()
        if (!out.querySelector('.spoken')) {
          const p = document.createElement('p')
          p.className = 'spoken'
          p.textContent = u.text
          out.append(p)
        }
      }
      audio.setAttribute('aria-pressed', 'true')
      label.textContent = t('Durdur', 'Stop')
      this.speaking = true
      window.speechSynthesis.speak(u)
    }
    update()
  }
}
if (!customElements.get('zeta-engine')) customElements.define('zeta-engine', ZetaEngine)
