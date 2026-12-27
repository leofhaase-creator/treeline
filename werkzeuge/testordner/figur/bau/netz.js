'use strict';
// Netz-Sammler: Eckpunkte mit Gewichten und Stoff, Schalen aus der Körperfläche, Ringe (Röhren), Knöpfe, Bänder.
const M = require('./mathe.js'), K = require('./koerper.js');
const BI = n => { const i = K.BONES.indexOf(n); if (i < 0) throw new Error('Knochen ' + n); return i; };

function normalen(P, F) {
  const N = P.map(() => [0, 0, 0]);
  for (const [a, b, c] of F) {
    const n = M.cross(M.sub(P[b], P[a]), M.sub(P[c], P[a]));
    for (const i of [a, b, c]) { N[i][0] += n[0]; N[i][1] += n[1]; N[i][2] += n[2]; }
  }
  return N.map(M.norm);
}

class Netz {
  constructor() { this.p = []; this.n = []; this.w = []; this.a = []; this.bid = []; this.F = []; this.detail = []; }
  v(p, n, w, a, bid) { this.p.push(p); this.n.push(n); this.w.push(w); this.a.push(a.slice()); this.bid.push(bid || 0); return this.p.length - 1; }
  t(a, b, c, detail) { this.F.push([a, b, c]); this.detail.push(!!detail); }
  q(a, b, c, d, detail) { this.t(a, b, c, detail); this.t(a, c, d, detail); }
  dazu(o) { const off = this.p.length; o.p.forEach((p, i) => this.v(p, o.n[i], o.w[i], o.a[i], o.bid[i])); o.F.forEach((f, i) => this.t(f[0] + off, f[1] + off, f[2] + off, o.detail[i])); return this; }
}

// Körper als Grundlage: Eckpunkte (ein Geschlecht), Dreiecke, Normalen, Gewichte als Verzeichnis
function grund(k) {
  const F = [];
  for (const q of K.flaeche()) { F.push([q[0], q[1], q[2]]); if (q.length > 3) F.push([q[0], q[2], q[3]]); }
  const P = k.V.slice(0, K.NB), N = normalen(P, F), W = [];
  for (let i = 0; i < K.NB; i++) { const o = {}; for (const [b, g] of K.vier(i)) o[b] = g; W.push(o); }
  // Gewichte um die Hüfte weich verteilen: Hose und Jacke nutzen dieselben und bewegen sich so gemeinsam
  {
    const bk = k.knochen[BI('becken')].h[1], nb = P.map(() => new Set());
    for (const [a, b, c] of F) { nb[a] && nb[a].add(b).add(c); nb[b] && nb[b].add(a).add(c); nb[c] && nb[c].add(a).add(b); }
    for (let it = 0; it < 12; it++) {
      const alt = W.slice();
      for (let i = 0; i < W.length; i++) {
        if (Math.abs(P[i][1] - bk + .02) > .2 || Math.abs(P[i][0]) > .24 || !nb[i].size) continue;
        const m = {}; for (const b in alt[i]) m[b] = alt[i][b] * .4;
        for (const j of nb[i]) if (alt[j]) for (const b in alt[j]) m[b] = (m[b] || 0) + alt[j][b] * .6 / nb[i].size;
        W[i] = m;
      }
    }
  }
  // unter der Kleidung: Rumpf vorn glätten (keine Brustwarzen, kein Nabel)
  const nb = P.map(() => new Set()); for (const [a, b, c] of F) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const by = k.knochen[K.BONES.indexOf('brust')].h[1];
  const wahl = []; for (let i = 0; i < K.NB; i++) if (Math.abs(P[i][0]) < .17 && P[i][1] > by - .3 && P[i][1] < by + .18 && N[i][2] > .2) wahl.push(i);
  let Q = P.slice();
  for (let it = 0; it < (k.sex === 'f' ? 90 : 25); it++) { const R = Q.slice(); for (const i of wahl) { const m = [0, 0, 0]; for (const j of nb[i]) for (let c = 0; c < 3; c++) m[c] += Q[j][c] / nb[i].size; R[i] = M.lerp(Q[i], m, .65); } Q = R; }
  return { P: Q, N: normalen(Q, F), F, W, roh: P };
}
const gew = (W, namen) => namen.reduce((t, n) => t + (W[BI(n)] || 0), 0);
const mix = (a, b, t) => a + (b - a) * t;
const top4 = o => { const a = Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 4), s = a.reduce((t, x) => t + x[1], 0) || 1; return a.map(([b, g]) => [+b, g / s]); };

// Teil der Körperfläche, in dem feld(i) >= 0 ist, sauber an der Null-Linie abgeschnitten
function ausschnitt(G, feld) {
  const f = new Float64Array(G.P.length); for (let i = 0; i < G.P.length; i++) f[i] = feld(i);
  const S = { P: [], N: [], W: [], bid: [], f: [], F: [] }, um = new Map(), kante = new Map();
  const nimm = i => { if (um.has(i)) return um.get(i); const j = S.P.length; S.P.push(G.P[i]); S.N.push(G.N[i]); S.W.push(G.W[i]); S.bid.push(i); S.f.push(f[i]); um.set(i, j); return j; };
  const schnitt = (i, o) => {
    const key = i + '_' + o; if (kante.has(key)) return kante.get(key);
    const t = M.klemm(f[i] / (f[i] - f[o]), .001, .999), j = S.P.length, w = {};
    S.P.push(M.lerp(G.P[i], G.P[o], t)); S.N.push(M.norm(M.lerp(G.N[i], G.N[o], t)));
    for (const b in G.W[i]) w[b] = G.W[i][b] * (1 - t); for (const b in G.W[o]) w[b] = (w[b] || 0) + G.W[o][b] * t;
    S.W.push(w); S.bid.push(t < .5 ? i : o); S.f.push(0); kante.set(key, j); return j;
  };
  for (const tri of G.F) {
    const innen = tri.map(i => f[i] >= 0), n = innen.filter(Boolean).length;
    if (!n) continue;
    if (n === 3) { S.F.push(tri.map(nimm)); continue; }
    const r = n === 1 ? innen.indexOf(true) : innen.indexOf(false);
    const a = tri[r], b = tri[(r + 1) % 3], c = tri[(r + 2) % 3];
    if (n === 1) S.F.push([nimm(a), schnitt(a, b), schnitt(a, c)]);
    else { const ab = schnitt(b, a), ac = schnitt(c, a); S.F.push([ab, nimm(b), nimm(c)], [ab, nimm(c), ac]); }
  }
  return S;
}

function nachbarn(S) {
  const nb = S.P.map(() => new Set());
  for (const [a, b, c] of S.F) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  return nb.map(s => [...s]);
}
function raender(S) {
  const z = new Map();
  for (const t of S.F) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a; if (!z.has(key)) z.set(key, [a, b]); else z.set(key, null); }
  return [...z.values()].filter(Boolean);
}

/* Schale: Körperfläche um abstand(i) nach außen, geglättet (kein Nabel, keine Muskeln), nie näher als abstand*halt,
   mit Falten, Nähten und einer nach innen gezogenen Kante (sichtbare Dicke). */
function schale(G, o) {
  const S = ausschnitt(G, o.feld);
  const off = S.P.map((p, i) => typeof o.abstand === 'function' ? o.abstand(p, S.W[i], i) : o.abstand);
  let P = S.P.map((p, i) => M.add(p, M.mul(S.N[i], off[i])));
  const nb = nachbarn(S), rand = new Map();
  for (const [a, b] of raender(S)) { (rand.get(a) || rand.set(a, []).get(a)).push(b); (rand.get(b) || rand.set(b, []).get(b)).push(a); }
  for (let it = 0; it < (o.glatt || 0); it++) {
    P = P.map((p, i) => {
      const q = rand.has(i) ? rand.get(i) : nb[i]; if (!q.length) return p;
      const m = [0, 0, 0]; for (const j of q) for (let k = 0; k < 3; k++) m[k] += P[j][k] / q.length;
      let r = M.lerp(p, m, .6);
      const d = M.dot(M.sub(r, S.P[i]), S.N[i]), min = off[i] * (o.halt == null ? .8 : o.halt);
      if (d < min) r = M.add(r, M.mul(S.N[i], min - d));
      return r;
    });
  }
  let mantel = null;
  if (o.huelle != null) {
    // Rumpfteil als glatter Mantel: Radius je Richtung und Höhe, nach außen aufgefüllt und weich gezeichnet.
    // So folgt der Stoff keiner Körperform (Brust, Nabel, Hosentaschen), sondern fällt wie Kleidung.
    const NA = 40, DY = .02, y0 = o.huelle - .2, NY = 34;
    const rumpfI = P.map((p, i) => i).filter(i => !o.arm(S.W[i]) && S.P[i][1] < o.huelle + .5);
    const winkel = p => Math.atan2(p[0], p[2] - o.mz), radius = p => Math.hypot(p[0], p[2] - o.mz);
    let R = o.mantel;
    if (!R && rumpfI.length) {
    R = Array.from({ length: NY }, () => new Array(NA).fill(0));
    for (const i of rumpfI) {
      const p = P[i], a = Math.round(winkel(p) / (2 * Math.PI) * NA + NA) % NA, y = Math.max(0, Math.min(NY - 1, Math.round((p[1] - y0) / DY)));
      R[y][a] = Math.max(R[y][a], radius(p));
    }
    for (const z of R) { // Lücken ringsum füllen
      if (!z.some(v => v)) continue;
      const c = z.slice();
      for (let a = 0; a < NA; a++) if (!c[a]) { let l = 1, r = 1; while (!c[(a - l + NA) % NA]) l++; while (!c[(a + r) % NA]) r++; z[a] = (c[(a - l + NA) % NA] * r + c[(a + r) % NA] * l) / (l + r); }
    }
    for (let y = 0; y < NY; y++) if (!R[y].some(v => v)) { let n = y; while (n < NY && !R[n].some(v => v)) n++; R[y] = (R[n] || R[y - 1]).slice(); }

    const je = f => R.map((z, y) => z.map((v, a) => f(y, a, (dy, da) => R[Math.max(0, Math.min(NY - 1, y + dy))][(a + da + NA) % NA])));
    R = je((y, a, g) => Math.max(g(0, 0), g(1, 0), g(2, 0) - .006, g(-1, 0) - .004, g(0, 1) - .003, g(0, -1) - .003));
    for (let y = NY - 2; y >= 0; y--) for (let a = 0; a < NA; a++) R[y][a] = Math.max(R[y][a], R[y + 1][a] - .0055); // Stoff fällt von oben
    for (let it = 0; it < 6; it++) R = je((y, a, g) => g(0, 0) * .28 + (g(1, 0) + g(-1, 0) + g(0, 1) + g(0, -1)) * .18);
    }
    mantel = R;
    const lies = p => {
      const fa = winkel(p) / (2 * Math.PI) * NA + NA, fy = Math.max(0, Math.min(NY - 1.001, (p[1] - y0) / DY)), a = Math.floor(fa) % NA, y = Math.floor(fy), u = fa % 1, v = fy % 1;
      return mix(mix(R[y][a], R[y][(a + 1) % NA], u), mix(R[y + 1][a], R[y + 1][(a + 1) % NA], u), v);
    };
    for (const i of (R ? rumpfI : [])) {
      const p = P[i], l = radius(p) || 1, w = M.stufe(o.huelle + .46 - S.P[i][1], 0, .09);
      const zu = .004 + .008 * M.stufe(o.huelle + .05 - p[1], 0, .08) + (o.dick || 0);
      const r = mix(l, Math.max(l - .006, lies(p) + zu), w);
      P[i] = [p[0] / l * r, p[1], o.mz + (p[2] - o.mz) / l * r];
    }
  }
  let n = normalen(P, S.F);
  if (o.falte) P = P.map((p, i) => M.add(p, M.mul(n[i], Math.max(0, o.falte(S.P[i], S.W[i], n[i])))));
  n = normalen(P, S.F);
  const net = new Netz();
  P.forEach((p, i) => net.v(p, n[i], top4(S.W[i]), [o.stoff, o.ton ? o.ton(S.P[i], S.W[i]) : 128, o.naht ? Math.min(255, Math.round(o.naht(S.P[i], S.W[i]) * 1e4)) : 255, o.maske ? o.maske(S.P[i], S.W[i], S.bid[i]) : 0], S.bid[i]));
  for (const t of S.F) net.t(t[0], t[1], t[2], o.detail);
  if (o.kante) {
    // Kante: Rand-Eckpunkte verdoppeln und bis kurz über die Haut zurückziehen
    const neu = new Map();
    const innen = i => { if (neu.has(i)) return neu.get(i); const tief = o.kante === true ? off[i] * .75 : o.kante; const j = net.v(M.sub(P[i], M.mul(n[i], tief)), n[i], net.w[i], [net.a[i][0], 80, 255, net.a[i][3]], net.bid[i]); neu.set(i, j); return j; };
    for (const [a, b] of raender(S)) { const x = innen(a), y = innen(b); net.q(b, a, x, y, o.detail); }
  }
  net.schale = { S, P, n, off, mantel };
  return net;
}

// Ring-Flächen (Röhre/Loft): ringe = [[Punkte…]], gew(p) → Gewichte; Normalen aus der Fläche
function loft(ringe, stoff, gewF, o = {}) {
  const P = [], F = [], m = ringe[0].length;
  for (const r of ringe) for (const p of r) P.push(p);
  for (let i = 0; i + 1 < ringe.length; i++) for (let j = 0; j < (o.offen ? m - 1 : m); j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m;
    if (o.um) F.push([a, c, b], [b, c, d]); else F.push([a, b, c], [b, d, c]);
  }
  const deckel = (i, um) => { const c = P.length, r = ringe[i]; P.push([0, 1, 2].map(k => r.reduce((t, p) => t + p[k], 0) / m)); for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; F.push(um ? [c, b, a] : [c, a, b]); } };
  if (o.anfang) deckel(0, !o.um); if (o.ende) deckel(ringe.length - 1, !!o.um);
  const n = normalen(P, F), net = new Netz();
  P.forEach((p, i) => net.v(p, n[i], gewF(p), [stoff, o.ton || 128, o.naht ? Math.min(255, Math.round(o.naht(p) * 1e4)) : 255, 0], 0));
  for (const t of F) net.t(t[0], t[1], t[2], o.detail);
  return net;
}
function scheibe(c, n, r, h, stoff, gewF, seg = 8) {
  n = M.norm(n);
  const u = M.norm(M.cross(Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], n)), v = M.cross(n, u);
  const ring = (rr, hh) => Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2; return M.add(M.add(c, M.mul(n, hh)), M.add(M.mul(u, Math.cos(a) * rr), M.mul(v, Math.sin(a) * rr))); });
  return loft([ring(r, 0), ring(r, h * .7), ring(r * .7, h)], stoff, gewF, { ende: true, detail: true });
}
// flacher Riemen entlang von Punkten [p, Außen-Richtung]
function riemen(pfad, breit, dick, stoff, gewF, o = {}) {
  const ringe = pfad.map(([p, n], i) => {
    const d = M.norm(M.sub(pfad[Math.min(i + 1, pfad.length - 1)][0], pfad[Math.max(i - 1, 0)][0])), q = M.norm(M.cross(d, n)), nn = M.norm(n);
    return [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]].map(([a, b]) => M.add(p, M.add(M.mul(q, a * breit), M.mul(nn, b * dick))));
  });
  return loft(ringe, stoff, gewF, Object.assign({ anfang: true, ende: true }, o));
}
// Gewichte vom nächsten Körperpunkt
function naechste(G, filter) {
  const ids = []; for (let i = 0; i < G.P.length; i++) if (!filter || filter(i)) ids.push(i);
  return p => { let b = 0, bd = 1e9; for (const i of ids) { const q = G.P[i], d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < bd) { bd = d; b = i; } } return top4(G.W[b]); };
}
const fest = (...paare) => { const a = paare.map(([n, g]) => [BI(n), g]); return () => a; };

module.exports = { Netz, grund, schale, ausschnitt, loft, scheibe, riemen, naechste, fest, gew, top4, normalen, raender, BI };
