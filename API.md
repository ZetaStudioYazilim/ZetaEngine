# Zeta Engine API

[Try an actual request](https://zeta-engine-api.navy-shore-4781.chatgpt.site/) · [OpenAPI 3.1](https://zeta-engine-api.navy-shore-4781.chatgpt.site/openapi.json) · [Health](https://zeta-engine-api.navy-shore-4781.chatgpt.site/health) · [Türkçe](#türkçe)

Use the shared beta with no account or key, or run the same endpoint on your own host. You supply a position, the current engine score in centipawns from White’s perspective, and both clocks in seconds. The API returns the same probabilities as the [interactive analysis board](https://zetastudioyazilim.github.io/ZetaEngine/). It does not run Stockfish or choose a move.

## First request

```sh
curl -sS https://zeta-engine-api.navy-shore-4781.chatgpt.site/v1/estimate \
  -H 'Content-Type: application/json' \
  --data '{"fen":"8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49","cp":-192,"whiteSeconds":14,"blackSeconds":21}'
```

Expected values, rounded. The server also returns `meta` with API and model versions, scope, attribution, the calibration caveat, and a source link.

```json
{
  "whiteWin": 0.10024,
  "draw": 0.27137,
  "blackWin": 0.62839,
  "whiteScore": 0.23593,
  "lossRisk": 0.21544,
  "turn": "b",
  "ply": 98,
  "legal": 29,
  "captures": 3,
  "inCheck": false
}
```

The first three probabilities add to 1. White expected score includes half the draw probability. Move risk is the estimated probability of losing at least 80 cp on the current move. Do not add the risk to the three outcomes. See [evaluation and limitations](MODEL.md).

## JavaScript or TypeScript

Use the HTTP client below or import `estimate` from `./zeta.js` to keep the entire calculation on the device. In browsers, the live client can be imported from [GitHub Pages](https://zetastudioyazilim.github.io/ZetaEngine/api/client.js). For a pinned integration, use `api/client.js` and `api/client.d.ts` from the tagged source.

```js
import { createClient } from './api/client.js'
const zeta = createClient()
const position = {
  fen: '8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49',
  cp: -192, whiteSeconds: 14, blackSeconds: 21
}
const result = await zeta.estimate(position)
console.log(result.blackWin, result.lossRisk, result.meta.credit)
const { results } = await zeta.batch([position, { ...position, blackSeconds: 120 }])
console.log(results.map(row => row.lossRisk))
```

The two risks are approximately 21.5% and 15.4%. This scenario shows an association. It cannot establish the causal benefit of extra time. The optional second argument on each method accepts `{ signal }` for cancellation. The default timeout is 15 seconds. API errors expose `status`, `code` and, for an invalid batch row, `index`.

## Python 3

```python
import json
from urllib.request import Request, urlopen

data = {"fen": "8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49",
        "cp": -192, "whiteSeconds": 14, "blackSeconds": 21}
req = Request("https://zeta-engine-api.navy-shore-4781.chatgpt.site/v1/estimate",
              data=json.dumps(data).encode(), headers={"Content-Type": "application/json"})
with urlopen(req, timeout=10) as r:
    result = json.load(r)
print(result["blackWin"], result["lossRisk"], result["meta"]["credit"])
```

## Contract

| Endpoint | Input and return value |
|---|---|
| `POST /v1/estimate` | One position. The prediction and `meta` appear at the top level. |
| `POST /v1/batch` | `{"positions":[…]}` accepts 1–16 positions. Returns `results` in input order and one `meta` object. First invalid row rejects the entire batch. |
| `GET /health` | Service status, version and model version. |
| `GET /openapi.json` | Machine-readable schema with examples. Import the URL in an OpenAPI client. |
| `GET /` | Interactive console in English and Turkish with copyable requests. |

- Supply a legal six-field FEN including the move number. Support covers moves 11–56, at least two choices, two comparable grandmasters, and 15+10. No ratings, identity or prior moves are accepted. A FEN cannot encode repetition history.
- Use positive pre-move `whiteSeconds` and `blackSeconds`. The optional `baseSeconds` and `increment` can only be 900 and 10. Do not add the future increment to either clock.
- Use an integer `cp` between −400 and +400. White advantage is positive. For engines scoring from the side to move, invert once on Black's turn. Mate scores are out of scope.
- UTF-8 JSON requests are limited to 16 KiB. Errors return `{"error":{"code":"score","message":"…","index":1}}`. Batch indices start at zero. HTTP 400 indicates malformed JSON, 404 an unknown route, 405 the wrong method, 413 oversized input, 415 the wrong content type and 422 invalid fields or a position outside scope.
- The beta underestimated move risk in Istanbul. The game-weighted averages were 6.3% predicted and 9.5% observed. Display estimates as approximate. No per-player predictions or guarantees. For review, research and authorized commentary only.

## Self-hosting

From a checkout with Node.js 22 or later, run `npm start` or `node api/server.js`. No runtime packages or database are needed. Open [the local console](http://127.0.0.1:8787/) and pass `http://127.0.0.1:8787` to `createClient`. Run `npm test` to verify the model and HTTP adapter.

| Environment variable | Default and purpose |
|---|---|
| HOST | 127.0.0.1. Set the listener address explicitly for a container. |
| PORT | 8787 |
| ZETA_CORS_ORIGIN | Unset for same-origin browser calls. Set an exact origin such as `https://example.org` or `*` for a public browser API. |
| ZETA_ORIGIN | Public URL for generated OpenAPI server metadata behind a reverse proxy. |

If exposing the Node listener, use a reverse proxy for TLS, access rules and request limits. CORS controls browser access only. The public worker uses wildcard CORS without credentials. The shared beta has no uptime guarantee. The service code stores no positions. Requests to the shared address pass through its hosting provider. Keep sensitive analysis on your own host or use the local JavaScript model.

## Türkçe

[Canlı konsolu aç](https://zeta-engine-api.navy-shore-4781.chatgpt.site/). FEN, beyaz açısından motor puanı ve iki saati gir. **İsteği gönder** ile yanıtı gör. **Saatleri karşılaştır** ile aynı konumda siyahın kalan süresini değiştir. cURL, JavaScript veya Python sekmesinden isteği kopyala. Ortak beta anahtar istemez. Kendi sunucun için depo kökünde `npm start` çalıştır.

Bir piyon 100 cp’dir. 15+10 temposunda süreleri hamle öncesindeki saniye değerleriyle gönder. Siyahın sırası geldiğinde beyaz açısından yazılmış puanın işaretini değiştirme. Üç maç sonucunun dışında verilen `lossRisk`, bu tek hamlede en az 0,80 piyonluk değerlendirme kaybı olasılığıdır. İki GM için 11–56. hamleler ve ±4 piyon aralığı desteklenir. Uygulamada teşekkür satırını gösterebilir veya ürünün katkı bölümüne ekleyebilirsin.

Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.

Zeta Engine için ZetaChess’e ve Zeta Studio Yazılım’a teşekkürler.

[License](LICENSE) · [Lichess and third-party notices](SOURCES.md) · [Report an issue](https://github.com/ZetaStudioYazilim/ZetaEngine/issues)
