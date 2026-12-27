# Credits and distribution

Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.

| Material | Source and terms |
|---|---|
| Original code, interface, drawing of the pieces, training scripts and documentation | [Zeta Attribution License 1.0](LICENSE), custom permissive terms with a visible acknowledgment. No OSI approval claimed. |
| Inter variable typeface, Latin and Latin Extended | The Inter Project Authors, [SIL Open Font License 1.1](fonts/Inter-OFL.txt). Unmodified WOFF2 subsets from [Fontsource Inter 5.2.8](https://www.npmjs.com/package/@fontsource-variable/inter/v/5.2.8). |
| Chess rules and SAN parsing | [chess.js 1.4.0](https://github.com/jhlywa/chess.js/tree/v1.4.0) by Jeff Hlywa, distributed in vendor/chess.js without the source-map trailer. [BSD-2-Clause notice](vendor/chess.LICENSE). |
| Broadcast games | [Lichess broadcasts](https://database.lichess.org/#broadcasts), Lichess and broadcast contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). No bulk games, recordings, transcripts or account data are bundled. |
| model/parameters.js, model/metrics.json and examples.js | This project distributes these separately under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). We selected games, filtered moves, transformed board and clock features, fitted coefficients, measured errors and annotated three positions. Keep credit, license link, modification notices and share alike when sharing adaptations of this material. The software credit condition does not apply to these files. |
| Network weights | No Zeta neural network or Stockfish network is distributed. Parameters are logistic regression coefficients. |
| Engine scores | Sample lines computed locally with [Stockfish 19](https://github.com/official-stockfish/Stockfish), depth 18, MultiPV 3 at the root and 1 after the recorded move. Training scores are original broadcast annotations of varying depth. |
| Optional browser analysis | A separate [Stockfish.js](https://github.com/nmrugg/stockfish.js) 18 Lite single-thread worker by Chess.com and Stockfish contributors, GPLv3, loaded from [UNPKG](https://unpkg.com/stockfish@18.0.0/src/) only on request. Its WASM includes the upstream evaluation network. The worker and its code are outside this repository. The host sends UCI text to the worker. |
| Optional offline fitting tools | Install [python-chess](https://github.com/niklasf/python-chess) (GPL-3.0-or-later) for preprocessing and [NumPy](https://numpy.org/) (BSD) for fitting separately. No Python packages bundled. |

## Source positions

- [Keymer–Erdoğmuş, 49…](https://lichess.org/broadcast/fide-world-rapid-blitz-championships-2026-rapid-open-boards-31/round-8/B40a9ufR/znGNkqmY)
- [Gökerkan–Meier, 37.](https://lichess.org/broadcast/fide-world-rapid-blitz-championships-2026-rapid-open-boards-31/round-9/jhg9PIj4/Vjk42uRS)
- [Artemiev–Carlsen, 26.](https://lichess.org/broadcast/fide-world-rapid--blitz-championships-2025--rapid-open-1-30/round-7/9yiGH6mC/DRztT7ok)

Names identify historical positions. No endorsement by players, Lichess or Stockfish is implied.
