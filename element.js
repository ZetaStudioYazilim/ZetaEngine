// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { estimate, credit } from './zeta.js'
const css = `
:host{display:block;color:#121b30;font:15px/1.42 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;--blue:#073ec3;font-variant-numeric:tabular-nums}
*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{cursor:pointer;background:none}
button:focus-visible,input:focus-visible{outline:3px solid #8eaef8;outline-offset:1px}
.flex{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
h2{font-size:21px;letter-spacing:-.6px;margin:0;font-weight:650}
small,.note{font-size:12px;color:#54617a}.stats,.clocks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stats{margin:14px 0 7px}.stats div:nth-child(2){text-align:center}.stats div:last-child{text-align:right}
strong{font-size:clamp(26px,3vw,36px);letter-spacing:-1.4px;display:block;line-height:1.2}
.stats div:first-child strong,.risk b{color:var(--blue)}
.track{display:flex;overflow:hidden;border-radius:3px;height:13px;background:#d6dff0}
.track span{transition:width .2s}.track span:first-child{background:var(--blue)}.track span:last-child{background:#121b30}
.clocks{grid-template-columns:1fr 1fr;margin:18px 0 9px}.clocks label{background:#f2f5fb;border-radius:6px;padding:9px 13px;min-width:0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px}
.clocks input{width:6.3ch;text-align:right;letter-spacing:-.5px;font-size:21px;font-weight:600;background:transparent;border:0;padding:0}
.pick{display:flex;flex-wrap:wrap;align-items:center;gap:5px}.pick small{margin-right:auto}
button{border:1px solid #d6dfed;border-radius:5px;padding:5px 10px;font-size:13px;line-height:1.4;font-weight:520}
button:hover,button.on{color:var(--blue);background:#edf2ff;border-color:#8ba8eb}
.risk{margin:17px 0 3px;border-top:1px solid #e1e6ef;padding-top:13px;font-size:15px;font-weight:600}.risk b{font-size:23px;letter-spacing:-.7px}
.credit{margin-top:14px;font-size:11px;color:#59647b;line-height:1.5}
a{color:inherit;white-space:nowrap}.pick button{padding:5px 7px}p{margin:7px 0;font-size:14px}.audio{display:inline-flex;align-items:center;gap:7px;color:var(--blue)}[hidden]{display:none!important}
`
const clock = (value) => {
  const s = Math.round(value)
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
const seconds = (s) =>
  /^\d{1,2}:[0-5]\d$/.test(s) ? Number(s.split(':')[0]) * 60 + Number(s.split(':')[1]) : Number(s)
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
    root.innerHTML =
      '<style>' +
      css +
      '</style><div class="flex"><h2>' +
      t('Sonuç olasılıkları', 'Game probabilities') +
      '</h2><button class="audio"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg><span>' +
      t('Anlat', 'Listen') +
      '</span></button></div>' +
      '<div class="clocks">' +
      [white, black]
        .map(
          (n, i) =>
            '<label><small>' +
            n +
            ' · ' +
            t('dk:sn', 'mm:ss') +
            '</small><input aria-label="' +
            n +
            '" maxlength="5" value="' +
            clock(i ? s.blackSeconds : s.whiteSeconds) +
            '"></label>',
        )
        .join('') +
      '</div>' +
      '<div class="pick"><small>' +
      side +
      t(' için dene', ' clock') +
      '</small>' +
      [15, 30, 120].map((n) => '<button data-time="' + n + '">' + clock(n) + '</button>').join('') +
      '<button data-time="0">' +
      t('Sıfırla', 'Reset') +
      '</button></div>' +
      '<div aria-live="polite" id="out"></div><div class="credit">' +
      (tr ? 'Zeta Engine için ZetaChess’e ve Zeta Studio Yazılım’a teşekkürler.' : credit) +
      ' <a href="https://github.com/ZetaStudioYazilim/ZetaEngine/blob/main/SOURCES.md" target="_blank" rel="noopener">Lichess · CC BY-SA 4.0</a></div>'
    const audio = root.querySelector('.audio'),
      label = audio.querySelector('span'),
      out = root.querySelector('#out')
    const inputs = [...root.querySelectorAll('input')]
    const buttons = [...root.querySelectorAll('[data-time]')]
    let speech
    function reset() {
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
      buttons.forEach((b) =>
        b.classList.toggle(
          'on',
          Number(b.dataset.time) === (side === white ? current.whiteSeconds : current.blackSeconds),
        ),
      )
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
        out.textContent = errors[error.message] || t('Konumu kontrol et.', 'Check the position.')
        audio.hidden = true
        return
      }
      audio.hidden = !window.speechSynthesis
      const freq = [r.whiteWin, r.draw, r.blackWin]
      const pc = freq.map((v) => Math.floor(v * 100))
      const order = pc.map((p, i) => [freq[i] * 100 - p, i]).sort((a, b) => b[0] - a[0])
      for (let i = 0; i < 100 - pc.reduce((a, b) => a + b); i++) pc[order[i][1]]++
      const text = pc.map((x) => pct(x / 100, tr))
      const risk = pct(r.lossRisk, tr)
      out.innerHTML =
        '<div class="stats">' +
        [white, draw, black]
          .map((n, i) => '<div><small>' + n + '</small><strong>' + text[i] + '</strong></div>')
          .join('') +
        '</div>' +
        '<div class="track">' +
        freq.map((v) => '<span style="width:' + v * 100 + '%"></span>').join('') +
        '</div>' +
        '<div class="risk flex"><span>' +
        side +
        t(' · Hamle hatası riski', ' · Move risk') +
        '</span><b>' +
        risk +
        '</b></div>' +
        '<div class="note">' +
        t(
          'Bu hamlede en az 0,80 piyonluk değerlendirme kaybı.',
          'Chance of losing at least 0.80 pawns in evaluation on this move.',
        ) +
        '</div>' +
        '<p class="note">' +
        t(
          'İstanbul örnekleminde model riski düşük tahmin etti. Tahmin %6,3, gerçekleşen %9,5.',
          'Risk was underestimated in Istanbul. Predicted 6.3%, observed 9.5%.',
        ) +
        '</p>'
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
      label.textContent = t('Durdur', 'Stop')
      this.speaking = true
      window.speechSynthesis.speak(u)
    }
    update()
  }
}
if (!customElements.get('zeta-engine')) customElements.define('zeta-engine', ZetaEngine)
