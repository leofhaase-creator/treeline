#!/usr/bin/env python3
# Kopf-Schulter-Präparate (Posen h_*) aufbereiten: lose Teile weg, Ansatzfläche mittig auf den Ursprung,
# runder Abschluss zum Brett, Schwarzwild schaut etwas höher. Ganze Stücke und Schädel bleiben Byte für Byte gleich.
# Liest immer den Ausgangsstand aus git (QUELLE), schreibt nach models/lodge/daten/stk/. Aufruf: python3 praep_haupt.py
import json, subprocess, os, numpy as np
QUELLE = 'fb4be50'
ROOT = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], cwd=os.path.dirname(os.path.abspath(__file__)), text=True).strip()
REL = 'werkzeuge/testordner/revier/lodge/daten/stk/'   # Pfad im alten Stand (QUELLE)
ZIEL = 'models/lodge/daten/stk/'                      # dorthin wird geschrieben
alt = lambda f: subprocess.check_output(['git', 'show', f'{QUELLE}:{REL}{f}'], cwd=ROOT)
J = json.loads(alt('stuecke.json'))
BIN = {}
def datei(n):
    if n not in BIN: BIN[n] = alt(n + '.bin')
    return BIN[n]

def lies(x, basis, b):
    n = x.get('nv', basis['nv']); B = x if 'nv' in x else basis
    P = np.frombuffer(b, '<u2', n * 3, x['p']).reshape(-1, 3) / 65535 * np.array(x['ex']) + np.array(x['lo'])
    Q = np.frombuffer(b, 'i1', n * 4, x['q']).reshape(-1, 4).copy()
    I = np.frombuffer(b, '<u4' if B['w'] == 4 else '<u2', B['ni'], B['i']).reshape(-1, 3).astype(np.int64)
    U = np.frombuffer(b, '<u2', n * 2, B['u']).reshape(-1, 2).copy()
    return P.copy(), Q, I, U

def teile(P, I):
    """Punkte nach Lage verschweißen und zusammenhängende Teile finden"""
    _, inv = np.unique(np.round(P * 20000).astype(np.int64), axis=0, return_inverse=True)
    inv = inv.ravel(); par = list(range(inv.max() + 1))
    def f(i):
        while par[i] != i:
            par[i] = par[par[i]]; i = par[i]
        return i
    for a, b, c in inv[I]:
        r = f(a); par[f(b)] = r; par[f(c)] = r
    return inv, np.array([f(i) for i in range(len(par))])[inv]

def rand(I, inv, P):
    """Längste offene Randschleife (verschweißte Nummern)"""
    W = inv[I]; W = W[(W[:, 0] != W[:, 1]) & (W[:, 1] != W[:, 2]) & (W[:, 0] != W[:, 2])]
    d = {}
    for t in W:
        for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): d[e] = d.get(e, 0) + 1
    nxt = {}
    for (a, b), n in d.items():
        for _ in range(n - d.get((b, a), 0)): nxt.setdefault(a, []).append(b)
    out = []
    while nxt:
        s = v = next(iter(nxt)); l = [s]
        while v in nxt:
            w = nxt[v].pop()
            if not nxt[v]: del nxt[v]
            v = w
            if v == s: break
            l.append(v)
        out.append(l)
    return sorted(out, key=len, reverse=True)

glatt = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))

def radial(theta, th, r):
    o = np.argsort(th)
    return np.interp(theta, th[o], r[o], period=2 * np.pi)

def form(L):
    """Glatter Umriss (Ei-Form) um die Randpunkte L (x, y um die Mitte): wenige Fourier-Glieder, etwas voller"""
    th = np.arctan2(L[:, 1], L[:, 0]); r = np.hypot(L[:, 0], L[:, 1])
    g = np.linspace(-np.pi, np.pi, 360, endpoint=False); F = np.fft.rfft(radial(g, th, r)); F[4:] = 0
    s = np.fft.irfft(F, len(g))
    s *= 1.05 + .035 * np.clip(-np.sin(g), 0, 1)          # unten etwas mehr: volle Brust
    return g, s, th, r

def neue_pose(kk, h, K, x, b):
    P, Q, I, U = lies(x, K, b)
    inv, lab = teile(P, I)
    u, c = np.unique(lab, return_counts=True); haupt = u[c.argmax()]
    loop0 = rand(I[lab[I[:, 0]] == haupt], inv, P)[0]
    wp = np.zeros((inv.max() + 1, 3)); wp[inv] = P
    R = wp[loop0]
    weg = np.zeros(len(P), bool)
    for t in u:
        if t == haupt: continue
        m = lab == t; q = P[m]
        # lose Reste: kleine Teile unterhalb der Ansatzfläche bzw. beim Fuchs ganz unten (Schalen und Branten)
        if q[:, 2].max() < .09 and (q[:, 1].max() < R[:, 1].min() - .02 or (kk == 'fuchs' and q[:, 1].max() < -.11)): weg |= m   # nie Zähne, Gewaff, Augen (die sitzen weit vorn)
    lose = len(set(lab[weg]))
    ylim = None
    if kk == 'fuchs':                                     # der Vorderlauf hängt am Körper: unterhalb der Brust abschneiden
        ylim = -.012
        weg |= (P[:, 1] < ylim) & (P[:, 2] < .09)
    I = I[~weg[I].any(1)]
    # nach dem Abschneiden nur das größte Stück und die Teile am Kopf behalten
    inv, lab = teile(P, I)
    loop = rand(I[lab[I[:, 0]] == haupt] if (lab[I[:, 0]] == haupt).any() else I, inv, P)[0]
    wp = np.zeros((inv.max() + 1, 3)); wp[inv] = P
    R = wp[loop]
    mitte = np.array([(R[:, 0].min() + R[:, 0].max()) / 2, (R[:, 1].min() + R[:, 1].max()) / 2, 0])
    P = P - mitte
    L = R - mitte
    g, rE, th, rL = form(L[:, :2])
    a = (rE * np.abs(np.cos(g))).max(); bb = (rE * np.abs(np.sin(g))).max()
    zf = .62 * a                                          # so weit vor dem Brett läuft die Verbreiterung
    theta = np.arctan2(P[:, 1], P[:, 0]); r = np.hypot(P[:, 0], P[:, 1])
    D = radial(theta, g, rE) - radial(theta, th, rL)
    w = (1 - np.clip(P[:, 2] / zf, 0, 1)) ** 2
    brust = .07 * a * np.clip(-np.sin(theta), 0, 1) * np.sin(np.pi * np.clip(P[:, 2] / (zf * 1.15), 0, 1))
    ziel = np.maximum(r + D * w + brust * (r > .5 * radial(theta, th, rL)), 0)
    P2 = P.copy()
    fak = np.divide(ziel, r, out=np.ones_like(r), where=r > 1e-6)
    P2[:, 0] *= fak; P2[:, 1] *= fak
    # Randpunkte genau auf den Umriss und auf die Brettebene
    for n in loop:
        m = inv == n; t = np.arctan2(*(wp[n] - mitte)[[1, 0]]); re = radial(t, g, rE)
        P2[m] = [np.cos(t) * re, np.sin(t) * re, 0]
    P2[:, 2] = np.maximum(P2[:, 2], 0)
    # Haupt heben (nur Schwarzwild: geradeaus schauen statt zu Boden)
    hebe = None
    if kk in ('keiler', 'bache') and h != 'h_roehrend':
        phi = np.radians(-17); pv = np.array([0, 0, .10])
        def dreh(Q_, ang):
            c_, s_ = np.cos(ang), np.sin(ang); v = Q_ - pv; o = v.copy()
            o[:, 1] = c_ * v[:, 1] - s_ * v[:, 2]; o[:, 2] = s_ * v[:, 1] + c_ * v[:, 2]
            return o + pv
        t = glatt((P2[:, 2] - .02) / .30)
        P2 = np.where((t > 0)[:, None], dreh(P2, phi * t), P2)
        P2[:, 2] = np.maximum(P2[:, 2], 0)
        hebe = (phi, pv)
    # Normalen dort neu rechnen, wo sich etwas bewegt hat
    used = np.zeros(len(P), bool); used[I.ravel()] = True
    bewegt = (np.abs(P2 - P).max(1) > 2e-4) & used
    fn = np.cross(P2[I[:, 1]] - P2[I[:, 0]], P2[I[:, 2]] - P2[I[:, 0]])
    acc = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(acc, inv[I[:, k]], fn)
    N = acc[inv]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
    alt_n = Q[:, :3] / 127
    if np.sum(N[~bewegt & used] * alt_n[~bewegt & used]) < 0: N = -N
    Q[bewegt, :3] = np.clip(np.round(N[bewegt] * 127), -127, 127).astype(np.int8)
    # ungenutzte Punkte entfernen
    idx = np.flatnonzero(used); neu = np.full(len(P), -1); neu[idx] = np.arange(len(idx))
    return dict(P=P2[idx], Q=Q[idx], U=U[idx], I=neu[I], mitte=mitte, hebe=hebe, a=float(a), b=float(bb),
                lose=lose, rand=[int(neu[np.flatnonzero((inv == n) & used)[0]]) for n in loop])

def matrix(a): return np.array(a, float).reshape(4, 4).T
def liste(M): return [round(float(v), 6) for v in M.T.ravel()]

bericht = {}
for kk, K in J['koerper'].items():
    name = 'k_' + kk
    posen = [h for h in K['posen'] if h.startswith('h_')]
    if not posen: continue
    b = datei(name)
    neu = {h: neue_pose(kk, h, K, K['posen'][h], b) for h in posen}
    a = neu['h_gerade']['a']; bb = neu['h_gerade']['b']
    K['brett'] = round(float(max(a / .36, bb / .355, .36)), 3)      # Größe des Eichenschilds (wie schild() im Haus)
    for h in posen:
        x = K['posen'][h]; q = neu[h]
        T = np.eye(4); T[:3, 3] = -q['mitte']
        if q['hebe']:
            phi, pv = q['hebe']; c_, s_ = np.cos(phi), np.sin(phi)
            Rm = np.eye(4); Rm[1:3, 1:3] = [[c_, -s_], [s_, c_]]
            Tp = np.eye(4); Tp[:3, 3] = pv; Tm = np.eye(4); Tm[:3, 3] = -pv
            T = Tp @ Rm @ Tm @ T
        x['b'] = {k: liste(T @ matrix(v)) for k, v in x['b'].items()}
        x['_neu'] = q
        bericht[kk + ' ' + h] = dict(lose=q['lose'], breite=round(2 * q['a'], 3), hoehe=round(2 * q['b'], 3), punkte=len(q['P']))

# neue Binärdateien: alle alten Blöcke unverändert übernehmen (nur die ersetzten h_-Blöcke fallen weg)
for kk, K in J['koerper'].items():
    if not any('_neu' in x for x in K['posen'].values()): continue
    b = datei('k_' + kk); out = bytearray(); schon = {}
    def put(data):
        o = len(out); out.extend(data); out.extend(b'\0' * (-len(data) % 4)); return o
    def alt_block(o, n):
        if (o, n) not in schon: schon[(o, n)] = put(b[o:o + n])
        return schon[(o, n)]
    def uebernehmen(obj, nv, ni, w):
        for key, n in (('p', nv * 6), ('q', nv * 4), ('u', nv * 4), ('c', nv * 4), ('i', ni * w)):
            if isinstance(obj.get(key), int): obj[key] = alt_block(obj[key], n)
    basis = dict(nv=K['nv'], ni=K['ni'], w=K.get('w', 2))
    for t in K['starr']: uebernehmen(t, t['nv'], t['ni'], t['w'])
    for h, x in K['posen'].items():
        if '_neu' in x: continue
        uebernehmen(x, x.get('nv', K['nv']), x.get('ni', K['ni']), x.get('w', K.get('w', 2)))
    uebernehmen(K, basis['nv'], basis['ni'], basis['w'])
    for h, x in K['posen'].items():
        q = x.pop('_neu', None)
        if not q: continue
        P = q['P']; lo = P.min(0); ex = np.maximum(P.max(0) - lo, 1e-3); w = 2 if len(P) < 65536 else 4
        x.update(nv=len(P), ni=q['I'].size, w=w, lo=[round(float(v), 6) for v in lo], ex=[round(float(v), 6) for v in ex])
        x['p'] = put(np.round((P - lo) / ex * 65535).clip(0, 65535).astype('<u2').tobytes())
        x['q'] = put(q['Q'].tobytes()); x['u'] = put(q['U'].tobytes())
        x['i'] = put(q['I'].astype('<u2' if w == 2 else '<u4').tobytes())
    open(os.path.join(ROOT, ZIEL, 'k_' + kk + '.bin'), 'wb').write(out)
    BIN['k_' + kk] = bytes(out)

# Kästen der Kopf-Schulter-Haltungen (Körper, Geweih/Gewaff) neu messen
def punkte(t, b):
    return np.frombuffer(b, '<u2', t['nv'] * 3, t['p']).reshape(-1, 3) / 65535 * np.array(t['ex']) + np.array(t['lo'])
for m, mo in J['modelle'].items():
    K = J['koerper'][mo['k']]
    for h in [h for h in mo['box'] if h.startswith('h_')]:
        x = K['posen'][h]; kb = datei('k_' + mo['k'])
        alle = [punkte(dict(x, nv=x['nv']), kb)]
        def dazu(t, b, bn):
            M = matrix(x['b'][bn]); p = punkte(t, b); alle.append(p @ M[:3, :3].T + M[:3, 3])
        for t in K['starr']: dazu(t, kb, t['b'])
        if mo['g']:
            for t in J['geweih'][mo['g']]['teile']: dazu(t, datei('g_' + mo['g']), K['kopf'])
        V = np.vstack(alle)
        mo['box'][h] = [[round(float(v), 3) for v in V.min(0)], [round(float(v), 3) for v in V.max(0)]]
json.dump(J, open(os.path.join(ROOT, ZIEL, 'stuecke.json'), 'w'), separators=(',', ':'))
for k, v in bericht.items(): print(k, v)
print('Bretter', {k: K['brett'] for k, K in J['koerper'].items() if 'brett' in K})
