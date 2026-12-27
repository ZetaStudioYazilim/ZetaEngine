# GM 15+10 · model card

The unit of prediction is a decision before the move. The player to move and their opponent are treated as comparable GMs. No names, ratings, eventual result, time actually spent or future evaluation are features. Game results and subsequent evaluations are labels. Clock comparisons show an association and do not measure the causal benefit of extra thinking time.

## What the numbers mean

Three regularized logistic regressions estimate a draw, a mover win given a decisive result, and a drop of at least 80 centipawns from the mover's perspective on this move. The first two combine into a three-way distribution. White expected score is White win plus half a draw. The move risk is distinct from the chance of losing the game or fully surrendering an advantage.

Features include the pre-move engine score and nonlinear transformations, log clocks with 10 seconds added as a scale offset, ply, number of pieces, legal moves, captures, check and selected interactions. These are proxies for complexity. The model does not estimate the probability of finding any particular candidate, the depth of a human calculation or the number of forced future decisions. It never chooses a move. Displayed lines come from Stockfish. Three position notes were written by hand.

## Evaluation

Training used 242,707 decisions from 4,229 broadcast games outside the Istanbul evaluation set. Evaluation used 35,616 decisions from 636 games in the 2026 Istanbul World Rapid Open broadcast snapshot. No identical full move sequences were shared across those sets. Istanbul had already been examined during exploratory analysis, so treat this as a retrospective event check. Players may recur. The 2025 Artemiev example is illustrative, outside the Istanbul evaluation set.

Both sides must have GM tags. Only 900+10 games, plies 21–112, at least two legal moves, non-terminal states, valid adjacent clocks, numeric scores before and after, pre-move scores within ±400 centipawns, and recorded results qualify. The filter excludes mate scores. The 0.80 threshold defines a measured event and places no constraint on candidate moves.

| Mean per-game Brier loss, lower is better | Score alone | Zeta |
|---|---:|---:|
| White win, draw, Black win | 0.56674 | 0.54619 |
| Immediate loss of at least 0.80 | 0.07931 | 0.07857 |

The baseline uses the same logistic targets and only the first five score features. These comparisons measure the added features together. They do not isolate clocks or compare against Stockfish playing strength. Multiclass loss sums squared errors over all outcomes. Binary loss uses a single squared error. We average over decisions within each game, then over games. A paired 3,000-resample game bootstrap gives a 95% interval of −0.02839 to −0.01280 for the difference in outcome loss and −0.00126 to −0.00019 for the difference in move-risk loss. This reflects game variation within one snapshot and misses cross-event uncertainty.

**Risk calibration needs work.** Average model risk was 6.30% against 9.50% observed with equal game weights. The percentages shown for individual positions are exploratory. Broadcast evaluation versions and depths vary. A clock annotation may differ from what appeared on screen. FEN cannot recover repetition history. A new event and a timed study with GMs would be needed to validate generalization and calculation claims.

## Inspect or refit

[Source terms](SOURCES.md) · [Full metrics](model/metrics.json) · [Inference](zeta.js)

The public package provides coefficients, filters, fitting code and metrics. It does not ship the normalized corpus. Repeating the exact fit requires the same input snapshot. To fit a comparable study, prepare separate gzipped JSON Lines files from [broadcasts](https://database.lichess.org/#broadcasts), starting at the standard initial position. Deduplicate games across splits. Confirm the time control from metadata or event rules. Supply one object per game with the following fields.

| Field | Format |
|---|---|
| base_s, inc_s | Integer seconds, 900 and 10 |
| titles | White and Black titles as a two-element array |
| uci | Space-separated UCI moves |
| clk | Array of seconds remaining for each mover after increment |
| ev | Array of pawn scores for White after each ply, null for missing values |
| result | 1-0, 0-1 or 1/2-1/2 |

From a separate working copy with Python 3, chess 1.11.2 and NumPy 2.3.5 installed, run the following. The last command overwrites local coefficients and metrics. The training files are tab-separated and carry anonymous game indices.

```sh
python3 model/prepare.py train.jsonl.gz > train.tsv
python3 model/prepare.py holdout.jsonl.gz > holdout.tsv
python3 model/train.py train.tsv holdout.tsv
```

Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
