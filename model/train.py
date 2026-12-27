"""Fit logistic models and evaluate by game. Run from the repository root.
Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
"""
import numpy as np
import sys, json, pathlib

def features(data):
    gid, cp, own, rival, ply, legal, caps, check, pieces, outcome, loss = data.T
    e = cp/100
    a = abs(e)
    room = np.log((own+10)/130)
    other = np.log((rival+10)/130)
    phase = (ply-60)/40
    mob = (np.minimum(legal,60)-30)/20
    mat = (pieces-20)/10
    c = np.minimum(caps,10)/5
    base = [np.ones_like(e), e, a, np.tanh(e*2), np.tanh(a*2)]
    more = [room, other, phase, mob, mat, c, check, room*e, other*e,
            phase*e, mat*e, room*a, other*a, phase*a, mob*a, mat*a, c*a,
            check*a, room*mob, room*c, mat*phase]
    group, index, counts = np.unique(gid, return_inverse=True, return_counts=True)
    return (np.column_stack(base+more), (outcome==0, outcome>0, loss),
            1/counts[index], len(group), index)

def logistic(x):
    return 1/(1+np.exp(-np.clip(x,-40,40)))

def fit(x,y):
    beta = np.zeros(x.shape[1])
    reg = 4*np.eye(len(beta))
    reg[0,0] = 0
    for _ in range(25):
        p = logistic(x@beta)
        h = x.T@(x*(p*(1-p))[:,None])+reg
        delta = np.linalg.solve(h, x.T@(y-p)-reg@beta)
        beta += delta
        if np.linalg.norm(delta)<1e-8:
            break
    return beta

x, (d,w,l), _, n, _ = features(np.loadtxt(sys.argv[1]))
v, (td,tw,tl), weights, t, ix = features(np.loadtxt(sys.argv[2]))
actual = np.column_stack((tw,td,~(tw|td)))
metrics = dict(training_games=n, training_decisions=len(x), evaluation_games=t,
               evaluation_decisions=len(v))
errors = {}
for name,k in (("score",5), ("full",x.shape[1])):
    models = [fit(x[:,:k],d), fit(x[~d,:k],w[~d]), fit(x[:,:k],l)]
    draw, win, risk = [logistic(v[:,:k]@beta) for beta in models]
    pred = np.column_stack(((1-draw)*win,draw,(1-draw)*(1-win)))
    losses = np.column_stack((((pred-actual)**2).sum(1), (risk-tl)**2))
    per_game = np.column_stack([np.bincount(ix,weights*col) for col in losses.T])
    metrics[name] = dict(zip(("wdl_brier","risk_brier"),per_game.mean(0).tolist()))
    errors[name] = per_game
    if name == "full":
        metrics['risk_observed'] = float(np.average(tl,weights=weights))
        metrics['risk_predicted'] = float(np.average(risk,weights=weights))
        pathlib.Path('model/parameters.js').write_text(
            '// Lichess broadcasts. Derived coefficients, CC BY-SA 4.0. See SOURCES.md.\n'
            'export const weights = '+json.dumps([b.round(10).tolist() for b in models],indent=2)+'\n')
rng = np.random.default_rng(27)
diff = errors['full']-errors['score']
samples = np.array([diff[rng.integers(0,t,t)].mean(0) for _ in range(3000)])
metrics["paired_95pct_full_minus_score_wdl_risk"] = np.quantile(samples,[.025,.975],axis=0).tolist()
report = json.dumps(metrics,indent=2)
print(report)
pathlib.Path('model/metrics.json').write_text(report+'\n')
