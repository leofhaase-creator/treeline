#!/usr/bin/env python3
# b) Zählt lose Teile unter oder neben der Ansatzfläche aller Kopf-Schulter-Haltungen. Aufruf: lose_teile.py [git-Stand, z. B. fb4be50]
import json, sys, subprocess, numpy as np
REL = 'werkzeuge/testordner/revier/lodge/daten/stk/'
lies = lambda f: subprocess.check_output(['git', 'show', f'{sys.argv[1]}:{REL}{f}']) if len(sys.argv) > 1 else open(REL + f, 'rb').read()
J = json.loads(lies('stuecke.json')); summe = 0
for k, K in J['koerper'].items():
    b = lies('k_' + k + '.bin')
    for h, x in K['posen'].items():
        if not h.startswith('h_'): continue
        P = np.frombuffer(b, '<u2', x['nv'] * 3, x['p']).reshape(-1, 3) / 65535 * np.array(x['ex']) + np.array(x['lo'])
        I = np.frombuffer(b, '<u4' if x['w'] == 4 else '<u2', x['ni'], x['i']).reshape(-1, 3).astype(int)
        _, inv = np.unique(np.round(P * 20000).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel()
        par = list(range(inv.max() + 1))
        def f(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for a, c, d in inv[I]: r = f(a); par[f(c)] = r; par[f(d)] = r
        lab = np.array([f(i) for i in range(len(par))])[inv]
        u, n = np.unique(lab[I[:, 0]], return_counts=True); haupt = u[n.argmax()]
        M = P[lab == haupt]; G = M[M[:, 2] < .012]                       # Ansatzfläche am Brett
        lose = []
        for t in u:
            if t == haupt: continue
            q = P[lab == t]
            if q[:, 2].max() < .09 and (q[:, 1].max() < G[:, 1].min() - .01 or q[:, 0].max() < G[:, 0].min() or q[:, 0].min() > G[:, 0].max()):
                lose.append(len(q))
        summe += len(lose)
        print(f'{k:10s} {h:11s} lose Teile: {len(lose)}  {lose if lose else ""}   Mitte Ansatz x={ (G[:,0].min()+G[:,0].max())/2:+.3f} y={(G[:,1].min()+G[:,1].max())/2:+.3f}')
print('zusammen:', summe)
