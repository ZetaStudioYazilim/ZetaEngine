"""Convert normalized public broadcast records to pre-move features and labels.
Usage: python3 model/prepare.py train.jsonl.gz ... > train.tsv
Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
"""
import sys, json, gzip, math
import chess

def score(value):
    try:
        return round(float(value)*100)
    except (TypeError, ValueError, OverflowError):
        return None

def valid(c, j):
    return (c[j] is not None and 0 < c[j] <= 900 + 10*(j//2+1)
            and (j < 2 or (c[j-2] and c[j] <= c[j-2]+10)))

def positions(g):
    if (g.get("base_s"), g.get("inc_s")) != (900, 10) or g["titles"] != ["GM","GM"]:
        return
    if not g.get("ev") or g["result"] not in ("1-0","0-1","1/2-1/2"):
        return
    board = chess.Board()
    c, ev = g["clk"], g["ev"]
    for i, move in enumerate(g["uci"].split()[:112]):
        if i >= len(c) or i >= len(ev):
            break
        before = score(ev[i-1]) if i >= 20 else None
        after = score(ev[i])
        side = 1 if board.turn else -1
        if (before is not None and abs(before) <= 400 and after is not None
                and all(valid(c,j) for j in (i-2,i-1,i))):
            moves = list(board.legal_moves)
            if len(moves) > 1 and not board.is_game_over():
                caps = sum(board.is_capture(m) for m in moves)
                outcome = side * {"1-0":1,"0-1":-1,"1/2-1/2":0}[g["result"]]
                yield (side*before, c[i-2], c[i-1], i+1, len(moves), caps,
                       int(board.is_check()), chess.popcount(board.occupied),
                       outcome, int(side*(before-after)>=80))
        board.push_uci(move)

seen = set()
for file in sys.argv[1:]:
    with gzip.open(file,"rb") as source:
        for raw in source:
            if b'900' not in raw or b'GM' not in raw:
                continue
            g = json.loads(raw)
            key = g["uci"]
            if key in seen:
                continue
            seen.add(key)
            try:
                rows = list(positions(g))
            except ValueError:
                continue
            for row in rows:
                print(len(seen), *row, sep="\t")
