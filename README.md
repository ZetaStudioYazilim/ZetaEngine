# Zeta Engine · GM Rapid Beta

[Try the API](https://zeta-engine-api.navy-shore-4781.chatgpt.site/) · [Integration guide](API.md) · [Open the demo](https://zetastudioyazilim.github.io/ZetaEngine/) · [Model card](MODEL.md) · [Feedback](https://github.com/ZetaStudioYazilim/ZetaEngine/issues) · [Türkçe](#türkçe)

Zeta Engine estimates game outcomes and immediate move risk for two comparable grandmasters at 15+10 using a chess position, an engine score and both clocks.

[![The Zeta Engine analysis board showing the Keymer–Erdoğmuş position, editable clocks, probabilities and three candidate lines](screenshots/analysis.png)](https://zetastudioyazilim.github.io/ZetaEngine/)

Try Keymer–Erdoğmuş. Select the clock next to either player to edit it or use a preset. Change Black’s clock from 21 seconds to 2 minutes, leaving the evaluation unchanged. Select a line to play its first move or inspect the actual move. The vertical bar is White’s expected score. The horizontal bar separates wins, draws and losses. The risk estimate applies only to the side to move.

## HTTP service

Try the [shared API console](https://zeta-engine-api.navy-shore-4781.chatgpt.site/) with no key. Enter a FEN, White evaluation and both clocks, then copy a working request as cURL, JavaScript or Python. `POST /v1/estimate` evaluates one position. `POST /v1/batch` compares up to 16. [OpenAPI schema](https://zeta-engine-api.navy-shore-4781.chatgpt.site/openapi.json) · [Client and self-hosting](API.md)

To run your own copy, use Node.js 22+ and `npm start` from the checkout. Open [127.0.0.1:8787](http://127.0.0.1:8787/). No additional packages are required.

## Quick start

From a clean checkout, use Node.js 22+ without installing packages.

```sh
node example.js
node --test tests/*.test.js
```

For the complete browser demo run `python3 -m http.server 8000 --bind 127.0.0.1` in the checkout and open [localhost](http://127.0.0.1:8000). Import a six-field FEN and type the engine score in pawns from White’s perspective, or opt into Stockfish 18 Lite. The engine download from UNPKG is about 7.3 MB. Sample positions include precomputed Stockfish 19 lines and need no engine download. The Listen button uses the browser's speech service. Voice availability and network use depend on the device.

## JavaScript

```js
import { estimate, credit } from './zeta.js'
const result = estimate({
  fen: '8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49',
  cp: -192, whiteSeconds: 14, blackSeconds: 21
})
console.log(credit, result)
```

Rounded output for that input is 10% White win, 27% draw, 63% Black win, 22% Black move risk. The risk is a separate event. `cp` is integer centipawns for White, so positive is better for White. Values are fractions in the API. `whiteScore` is White's win probability plus half the draw probability. Supply a legal position with correct move number and clocks before the decision. Invalid or unsupported scenarios raise a RangeError.

## Embed

```html
<script type="module" src="https://zetastudioyazilim.github.io/ZetaEngine/element.js"></script>
<zeta-engine lang="en"
  fen="8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49"
  cp="-192" white-seconds="14" black-seconds="21">
</zeta-engine>
```

Use `lang="tr"` for Turkish. Add `theme="night"` for the navy panel shown in the demo. Omit it for light backgrounds. Listen for `zeta-change` events to read the input and output in `event.detail`. The hosted URL follows main. To pin a version, self-host the tagged release retaining the file layout and notices. All inference runs in JavaScript. No accounts, API keys, or external analytics.

## Scope

For review, training and authorized commentary. Do not consult during your own ongoing game. The beta covers moves 11–56, scores from −4 to +4 pawns, and comparable GMs at 15+10. It estimates population averages and excludes identity. It cannot establish what a player saw or how long a shown line would take to verify. Risk ran low on the Istanbul sample, 6.3% predicted versus 9.5% observed, averaged by game. [See the evaluation and caveats.](MODEL.md)

## Türkçe

Oyuncu adının yanındaki saate dokunarak süreyi değiştir veya hazır sürelerden birini seç. Siteye eklenen kartta lacivert görünüm için `theme="night"`, Türkçe için `lang="tr"` kullan.

[Ortak API’yi dene](https://zeta-engine-api.navy-shore-4781.chatgpt.site/) · [Entegrasyon rehberi](API.md#türkçe) · [OpenAPI](https://zeta-engine-api.navy-shore-4781.chatgpt.site/openapi.json)

Kendi yazılımından HTTP ile tek konum veya 16 konuma kadar toplu istek gönderebilirsin. Ortak beta erişim anahtarı istemez. Kendi sunucun için depo kökünde `npm start` yeterli.

Zeta Engine, eşit güçte iki büyükustanın 15+10 oyununda konum, motor puanı ve iki saate göre maç sonucunu ve sıradaki hamlede en az 0,80 piyonluk kayıp riskini ayrı tahmin eder.

[Demoyu aç](https://zetastudioyazilim.github.io/ZetaEngine/), örnek partiyi seç ve sadece hamledeki oyuncunun saatini değiştir. Tahtanın yanındaki çubuk beyazın puan beklentisidir. “Anlat” cihazın sesli okuma özelliğini kullanır. FEN girerken puanı beyaz açısından yaz. Komut satırı ve bileşende bir piyon 100 santipiyondur. Tarayıcıdaki puan kutusunda bir piyon 1,00’dır.

Beta 11–56. hamleleri ve −4 ile +4 arası konumları kapsar. Bir oyuncunun belirli bir varyantı hesaplayabileceğine dair kanıt sunmaz. İstanbul örnekleminde hamle riskini düşük tahmin etti. Kendi devam eden partinde kullanma.

## Credits

Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
Zeta Engine için ZetaChess’e ve Zeta Studio Yazılım’a teşekkürler.

Use and adapt the original code under the [Zeta Attribution License](LICENSE). Display the acknowledgment in your product or its credits or documentation. [Separate terms](SOURCES.md) apply to Lichess-derived materials, model parameters and third-party software. The repository includes no raw game archive or neural network weights.

For an optional browser smoke test with Playwright and Chromium installed separately, run `node tests/browser.mjs http://127.0.0.1:8000/`.
