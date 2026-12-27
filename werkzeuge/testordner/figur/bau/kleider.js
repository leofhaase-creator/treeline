'use strict';
// Alle Teile eines Geschlechts: Haut, Jacken, Hosen, Schuhe, Handschuhe, Kopfbedeckungen, Haare, Bart, Rucksack, Fernglas.
const M = require('./mathe.js'), K = require('./koerper.js'), N = require('./netz.js');
const { Netz, schale, loft, scheibe, riemen, naechste, fest, gew, raender, BI } = N;
// Stoffnummern (wie in test/figur/stoff.js)
const S = { haut: 0, wolle: 1, loden: 2, regen: 3, wald: 4, schnee: 5, warn: 6, jeans: 7, lodenh: 8, leder: 9, polster: 10, gummi: 11, filz: 12, haar: 13, metall: 14, reflex: 15, canvas: 16, plastik: 17, glas: 18, sohle: 19, regenh: 20 };

function alle(k) {
  const G = N.grund(k), B = n => k.knochen[BI(n)].h, sex = k.sex;
  const becken = B('becken')[1], hals = B('hals'), auge = k.augen[0].m, kopfoben = Math.max(...G.P.map(p => p[1]));
  const armN = s => { const h = K.HAND[s]; return [h.arm, h.ell, h.dreh, h.wrist, h.palm, ...h.f.flat()]; };
  const vorN = s => armN(s).slice(1);
  const seite = p => p[0] >= 0 ? 'L' : 'R';
  const ARM = ['L', 'R'].flatMap(armN);
  const armW = W => gew(W, ARM);
  const unterarm = W => gew(W, vorN('L')) + gew(W, vorN('R'));
  const beinW = W => gew(W, ['L', 'R'].flatMap(s => [s + '_oberschenkel', s + '_unterschenkel', s + '_fuss', s + '_zehen']));
  const fussW = W => gew(W, ['L_fuss', 'R_fuss', 'L_zehen', 'R_zehen']);
  const kopfW = W => gew(W, ['kopf']);
  const achse = s => { const h = K.HAND[s]; const a = B(h.arm), e = B(h.ell), w = B(h.wrist); return { a, e, w, d: M.norm(M.sub(w, e)), o: M.norm(M.sub(e, a)) }; };
  const handweg = (p, W) => { const x = achse(seite(p)); return M.dot(M.sub(p, x.w), x.d); }; // >0 jenseits des Handgelenks

  // vordere bzw. hintere Körperfläche an (x,y)
  function strahl(x, y, vorn, filter) {
    let best = null;
    for (const [a, b, c] of G.F) {
      const A = G.P[a], Bp = G.P[b], C = G.P[c];
      if (x < Math.min(A[0], Bp[0], C[0]) || x > Math.max(A[0], Bp[0], C[0]) || y < Math.min(A[1], Bp[1], C[1]) || y > Math.max(A[1], Bp[1], C[1])) continue;
      if (filter && !filter(G.W[a])) continue;
      const d = (Bp[1] - C[1]) * (A[0] - C[0]) + (C[0] - Bp[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-12) continue;
      const u = ((Bp[1] - C[1]) * (x - C[0]) + (C[0] - Bp[0]) * (y - C[1])) / d, v = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d, w = 1 - u - v;
      if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
      const z = u * A[2] + v * Bp[2] + w * C[2];
      if (best === null || (vorn ? z > best : z < best)) best = z;
    }
    return best;
  }
  const rumpf = W => armW(W) < .5 && kopfW(W) < .5;
  const vornZ = (x, y) => { const z = strahl(x, y, true, rumpf); return z == null ? hals[2] + .08 : z; };
  const hintenZ = (x, y) => { const z = strahl(x, y, false, rumpf); return z == null ? hals[2] - .1 : z; };

  const teile = {};
  // ======================= Haut: Kopf, Hals, Hände =======================
  const halsFeld = (p, W) => { if (armW(W) > .5) return handweg(p, W) + .05; return Math.min(p[1] - (hals[1] - .06), .14 - Math.abs(p[0])); };
  const lip = K.lippen();
  const naegel = new Set();
  for (const s of ['L', 'R']) for (const f of K.HAND[s].f) {
    const b = BI(f[2]), h = k.knochen[b].h, t = k.knochen[b].t, d = M.norm(M.sub(t, h));
    const ids = []; let max = 0;
    for (let i = 0; i < K.NB; i++) if ((G.W[i][b] || 0) > .6) { const a = M.dot(M.sub(G.P[i], h), d); max = Math.max(max, a); ids.push([i, a]); }
    for (const [i, a] of ids) if (a > max * .45 && G.N[i][1] > .35) naegel.add(i);
  }
  const haut = schale(G, {
    feld: i => halsFeld(G.P[i], G.W[i]), abstand: 0, stoff: S.haut,
    // drei stufenlose Masken: ton = Röte (ab 128 Fingernagel), naht = Bartschatten, maske = Lippen
    ton: () => 0, maske: () => 0
  });
  haut.a.forEach((at, j) => {
    const bid = haut.bid[j], p = G.P[bid], W = G.W[bid];
    let rot = 0, bart = 0;
    const dx = Math.abs(p[0]) - .045, dy = p[1] - (auge[1] - .04);
    rot = Math.max(rot, Math.exp(-(dx * dx + dy * dy) / .0006));
    rot = Math.max(rot, .9 * Math.exp(-(p[0] * p[0] + (p[1] - (auge[1] - .035)) ** 2) / .00025));
    if (armW(W) > .5) for (const s of ['L', 'R']) for (const f of K.HAND[s].f) for (const n of f.slice(1)) rot = Math.max(rot, .8 * Math.exp(-((M.len(M.sub(p, B(n))) / .011) ** 2)));
    if (Math.abs(p[0]) > .07 && Math.abs(p[1] - auge[1]) < .04) rot = Math.max(rot, .7);
    if (kopfW(W) > .4 && p[2] > hals[2] + .035) bart = M.stufe(auge[1] - .045 - p[1], 0, .02) * M.stufe(p[1] - (auge[1] - .16), 0, .015) * (1 - lip[bid]);
    at[1] = naegel.has(bid) ? 255 : Math.round(rot * 127);
    at[2] = Math.round(bart * 255);
    at[3] = Math.round(lip[bid] * 255);
  });
  // Wimpern (nur oben) und Augenbrauen gehören zur Haut (bewegen sich beim Blinzeln mit)
  const wq = Object.keys(K.G).filter(n => /eyelashes-2/.test(n)).flatMap(n => K.G[n]);
  const wm = new Map();
  const wv = i => { if (!wm.has(i)) wm.set(i, haut.v(k.V[i], [0, .3, 1], fest(['kopf', 1])(), [S.haar, 40, 255, 255], i)); return wm.get(i); };
  for (const q of wq) { const x = q.map(wv); haut.q(x[0], x[1], x[2], x[3], true); haut.q(x[3], x[2], x[1], x[0], true); }
  const rnd = M.zufall(sex === 'm' ? 77 : 99);
  const kopfZ = (x, y) => { const z = strahl(x, y, true, W => kopfW(W) > .5); return z == null ? auge[2] : z; };
  for (const s of [1, -1]) for (let i = 0; i < 130; i++) {
    const t = rnd(), x = s * (.011 + t * .046 + (rnd() - .5) * .004);
    const bogen = auge[1] + (sex === 'm' ? .0215 : .025) + Math.sin(t * 2.4) * (sex === 'm' ? .005 : .009) - t * t * .004;
    const y = bogen + (rnd() - .5) * (sex === 'm' ? .0065 : .0042) * (1 - t * .6);
    const l = .006 + rnd() * .004, w = M.norm([s * (.7 + t * .3), .5 - t * .9, 0]), q = [-w[1] * .00045, w[0] * .00045, 0];
    const p0 = [x, y, kopfZ(x, y) + .0007], x1 = x + w[0] * l, y1 = y + w[1] * l, p1 = [x1, y1, kopfZ(x1, y1) + .0012];
    const gw = fest(['kopf', 1])();
    let bid = 0, bd = 1; for (let j = 0; j < K.NB; j++) { const d = M.len(M.sub(G.P[j], p0)); if (d < bd) { bd = d; bid = j; } }
    const a = haut.v(M.sub(p0, q), [0, 0, 1], gw, [S.haar, 80, 255, 255], bid), b = haut.v(M.add(p0, q), [0, 0, 1], gw, [S.haar, 80, 255, 255], bid), c = haut.v(p1, [0, 0, 1], gw, [S.haar, 100, 255, 255], bid);
    // Vorderseite zeigt nach vorn
    if (M.cross(M.sub(haut.p[b], haut.p[a]), M.sub(haut.p[c], haut.p[a]))[2] > 0) haut.t(a, b, c, true); else haut.t(b, a, c, true);
  }
  teile.haut = { netz: haut, ziel: [14000, 3000, 500] };

  // ======================= Jacken =======================
  const jacken = {
    wolle: { stoff: S.wolle, off: .009, hem: -.005, falte: 1, kragen: 'rund' },
    loden: { stoff: S.loden, off: .017, hem: -.07, falte: .7, kragen: 'um', leiste: true, knopf: true, taschen: [[.075, .02, .115, .12], [.075, .33, .08, .08]] },
    regen: { stoff: S.regen, off: .016, hem: -.078, falte: 1.3, kragen: 'hoch', leiste: true, kapuze: true, taschen: [[.085, .06, .09, .13]] },
    tarn: { stoff: S.wald, off: .016, hem: -.065, falte: 1.1, kragen: 'um', leiste: true, taschen: [[.082, .035, .11, .13], [.078, .31, .095, .11]] },
    warn: { stoff: S.warn, off: .018, hem: -.04, falte: .8, kragen: 'hoch', leiste: true, reflex: true, taschen: [[.08, .05, .10, .10]] }
  };
  const kragenC = [0, hals[1] - (sex === 'm' ? .012 : .008), hals[2]], kragenN = M.norm([0, 1, .5]);
  for (const [name, j] of Object.entries(jacken)) {
    const hem = becken + j.hem;
    const feld = i => {
      const p = G.P[i], W = G.W[i];
      let f = .2;
      if (armW(W) < .5) f = p[1] - hem;
      if (p[1] > hals[1] - .13 && Math.abs(p[0]) < .13) f = Math.min(f, -M.dot(M.sub(p, kragenC), kragenN));
      f = Math.min(f, (.55 - kopfW(W)) * .2);
      if (unterarm(W) > .5) f = Math.min(f, -handweg(p, W) - .012);
      return f;
    };
    const weit = (p, W) => j.off * (armW(W) > .5 ? .85 : 1) + (armW(W) < .5 && p[1] < becken + .22 ? .007 * M.stufe(becken + .22 - p[1], 0, .12) : 0);
    const falte = (p, W) => {
      let a = 0; const x = achse(seite(p));
      if (armW(W) > .5) {
        const e = M.dot(M.sub(p, x.e), M.norm(M.sub(x.w, x.a))), r = M.rauschen(p[0] * 22, p[1] * 22, p[2] * 22);
        a += .0085 * Math.exp(-((e / .075) ** 2)) * Math.max(0, Math.sin(e * 170 + r * 5));
        const hw = -M.dot(M.sub(p, x.w), x.d); a += .006 * Math.exp(-(((hw - .09) / .05) ** 2)) * Math.max(0, Math.sin(hw * 210 + r * 6));
        a += .006 * r * r;
      } else {
        const r = M.rauschen(p[0] * 9, p[1] * 5, p[2] * 9);
        a += .008 * Math.exp(-(((p[1] - becken - .09) / .085) ** 2)) * Math.max(0, Math.sin(p[1] * 130 + r * 7));
        const d = M.len(M.sub(p, x.a)); a += .007 * Math.exp(-(((d - .1) / .06) ** 2)) * Math.max(0, Math.sin((p[1] + Math.abs(p[0])) * 150 + r * 4));
        a += .006 * M.rauschen(p[0] * 14, p[1] * 9, p[2] * 14) ** 2;
      }
      return a * j.falte;
    };
    const naht = (p, W) => {
      let d = .03; const s = seite(p), x = achse(s);
      if (armW(W) < .5) {
        if (Math.abs(p[0]) > .09) d = Math.min(d, Math.abs(p[2] - hals[2] + .005));
        d = Math.min(d, Math.abs(p[1] - hem - .025));
        if (p[2] < hals[2]) d = Math.min(d, Math.abs(p[1] - (hals[1] - .17)));
      } else {
        d = Math.min(d, Math.abs(M.dot(M.sub(p, x.a), x.o) - .045), Math.abs(M.dot(M.sub(p, x.w), x.d) + .065));
      }
      return Math.min(d, .0255);
    };
    const basis = { feld, abstand: weit, stoff: j.stoff, falte, naht, glatt: 14, halt: .85, kante: true, huelle: becken + .05, mz: hals[2] - .01, arm: W => armW(W) > .4,
      // Reflexband an den Ärmeln der Warnjacke (im Shader gezeichnet)
      maske: name === 'warn' ? (p, W) => (unterarm(W) > .5 && Math.abs(-handweg(p, W) - .12) < .026 ? 255 : 0) : null };
    const net = schale(G, basis);
    const P = net.schale;
    // Punkt auf der Jacke vorn bei (x,y)
    const vorn = (x, y) => { let z = vornZ(x, y), b = null, bd = 1e9; for (let i = 0; i < P.P.length; i++) { const q = P.P[i]; if (q[2] < hals[2]) continue; const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; b = q; } } return Math.max(z + j.off, b ? b[2] : z) + .004; };
    // Bündchen an Saum und Ärmeln
    const band = (zus, breit, dick, ton, stoff) => net.dazu(schale(G, Object.assign({}, basis, { feld: i => Math.min(feld(i), breit - zus(i)), abstand: (p, W) => weit(p, W) + dick, falte: null, naht: null, ton: () => ton, stoff: stoff || j.stoff, kante: .004, glatt: 8, detail: false, mantel: P.mantel, dick })));
    band(i => armW(G.W[i]) < .5 ? G.P[i][1] - hem : 1, .05, .0035, name === 'wolle' ? 60 : 105);
    band(i => unterarm(G.W[i]) > .5 ? -handweg(G.P[i], G.W[i]) - .012 : 1, name === 'wolle' ? .065 : .04, .004, name === 'wolle' ? 60 : 105);
    // Kragen: vom Halsausschnitt aus
    const rand = []; for (const [a, b] of raender(P.S)) for (const i of [a, b]) { const p = P.P[i]; if (p[1] > hals[1] - .11 && Math.abs(p[0]) < .13) rand.push(p); }
    const mitte = rand.reduce((t, p) => M.add(t, M.mul(p, 1 / rand.length)), [0, 0, 0]);
    const SEG = 32, ring = [];
    for (let s = 0; s < SEG; s++) {
      const a = s / SEG * Math.PI * 2;
      let sum = [0, 0, 0], w = 0;
      for (const p of rand) { let d = Math.atan2(p[0] - mitte[0], p[2] - mitte[2]) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const g = Math.exp(-((d / .2) ** 2)) + 1e-9; sum = M.add(sum, M.mul(p, g)); w += g; }
      ring.push(M.mul(sum, 1 / w));
    }
    const gwK = naechste(G, i => G.P[i][1] > hals[1] - .15 && armW(G.W[i]) < .3);
    const rad = (p, r, h) => { const d = M.norm([p[0] - mitte[0], 0, p[2] - mitte[2]]); return [p[0] + d[0] * r, p[1] + h, p[2] + d[2] * r]; };
    const vornOffen = (r) => { const o = []; for (let s = 1; s < SEG; s++) o.push(r[s]); return o; };
    if (j.kragen === 'rund') net.dazu(loft([ring.map(p => rad(p, .002, -.004)), ring.map(p => rad(p, -.002, .016)), ring.map(p => rad(p, -.011, .02)), ring.map(p => rad(p, -.015, .006))], j.stoff, gwK, { um: true, ton: 75 }));
    if (j.kragen === 'um') net.dazu(loft([ring, ring.map(p => rad(p, -.006, .028)), ring.map(p => rad(p, .006, .033)), ring.map((p, s) => { const vn = Math.max(0, Math.cos(s / SEG * Math.PI * 2)); return rad(p, .024 + vn * .016, .002 - vn * .028); })].map(vornOffen), j.stoff, gwK, { um: true, offen: true, ton: 112 }));
    if (j.kragen === 'hoch') net.dazu(loft([ring, ring.map(p => rad(p, -.004, .03)), ring.map(p => rad(p, -.008, .055)), ring.map(p => rad(p, -.014, .053)), ring.map(p => rad(p, -.012, .03))].map(vornOffen), j.stoff, gwK, { um: true, offen: true, ton: 118 }));
    // Leiste mit Knöpfen oder Reißverschluss
    if (j.leiste) {
      net.dazu(schale(G, Object.assign({}, basis, { feld: i => Math.min(feld(i), .019 - Math.abs(G.P[i][0]), G.P[i][2] - hals[2]), abstand: (p, W) => weit(p, W) + .0045, falte: null, naht: p => Math.abs(Math.abs(p[0]) - .013), ton: () => 116, kante: .004, glatt: 14 })));
      const oben = hals[1] - .09, unten = hem + .09;
      if (j.knopf || name === 'tarn') for (let i = 0; i < 5; i++) { const y = M.lerp([oben], [unten], 0) && oben + (unten - oben) * i / 4; net.dazu(scheibe([0, y, vorn(0, y) + .005], [0, 0, 1], .011, .005, S.metall, naechste(G, q => G.P[q][2] > hals[2] && armW(G.W[q]) < .3), 8)); }
      else {
        const pfad = []; for (let i = 0; i <= 14; i++) { const y = hals[1] - .075 + (hem + .02 - hals[1] + .075) * i / 14; pfad.push([[0, y, vorn(0, y) + .005], [0, 0, 1]]); }
        net.dazu(riemen(pfad, .006, .002, S.plastik, naechste(G, q => G.P[q][2] > hals[2] && armW(G.W[q]) < .3), { detail: true }));
        net.dazu(riemen([[pfad[0][0], [0, 0, 1]], [M.add(pfad[0][0], [0, -.04, .004]), [0, 0, 1]]], .01, .004, S.metall, gwK, { detail: true }));
      }
    }
    // Taschen mit Patte
    for (const [x, dy, b, h] of j.taschen || []) for (const s of [-1, 1]) {
      const yc = hem + .03 + dy + h / 2;
      const kasten = (cy, hb, hh) => i => { const p = G.P[i]; if (p[2] < hals[2] || armW(G.W[i]) > .4) return -1; const qx = Math.abs(p[0] - s * x) - hb, qy = Math.abs(p[1] - cy) - hh, r = .012; return Math.min(feld(i), r - Math.hypot(Math.max(qx + r, 0), Math.max(qy + r, 0)) - Math.min(Math.max(qx, qy) + r, 0)); };
      net.dazu(schale(G, Object.assign({}, basis, { feld: kasten(yc, b / 2, h / 2), abstand: (p, W) => weit(p, W) + .0075, falte: null, naht: null, ton: () => 118, kante: .007, glatt: 6, detail: true })));
      net.dazu(schale(G, Object.assign({}, basis, { feld: kasten(yc + h / 2 - .008, b / 2 + .004, .017), abstand: (p, W) => weit(p, W) + .0105, falte: null, naht: null, ton: () => 106, kante: .004, glatt: 6, detail: true })));
      if (name !== 'regen') net.dazu(scheibe([s * x, yc + h / 2 - .014, vorn(s * x, yc + h / 2 - .014) + .0115], [s * .1, 0, 1], .007, .004, name === 'warn' ? S.plastik : S.metall, naechste(G, q => G.P[q][2] > hals[2] && armW(G.W[q]) < .3), 7));
    }
    // Kapuze, liegt im Nacken
    if (j.kapuze) {
      const c = [0, hals[1] - .1];
      net.dazu(schale(G, Object.assign({}, basis, { feld: i => { const p = G.P[i]; if (p[2] > hals[2] - .02 || armW(G.W[i]) > .5) return -1; return Math.min(feld(i), 1 - Math.hypot(p[0] / .13, (p[1] - c[1]) / .11)) ; }, abstand: (p, W) => weit(p, W) + .004 + .045 * Math.max(0, 1 - Math.hypot(p[0] / .13, (p[1] - c[1] + .02) / .11)), falte: null, naht: p => Math.abs(p[0]), ton: () => 112, kante: .01, glatt: 4 })));
    }
    teile['jacke_' + name] = { netz: net, ziel: [9500, 2300, 340], saum: hem };
  }

  // ======================= Hosen =======================
  const hosen = {
    jeans: { stoff: S.jeans, off: .006, weit: 0, falte: 1, tasche: 'jeans' },
    loden: { stoff: S.lodenh, off: .0095, weit: .002, falte: .7, tasche: 'knie' },
    regen: { stoff: S.regenh, off: .012, weit: .005, falte: 1.4 },
    tarn: { stoff: S.wald, off: .012, weit: .006, falte: 1.2, tasche: 'cargo' }
  };
  const knie = B('L_unterschenkel')[1];
  for (const [name, h] of Object.entries(hosen)) {
    const oben = becken + .085;
    const feld = i => { const p = G.P[i], W = G.W[i]; return Math.min(oben - p[1], p[1] - .085, (.3 - armW(W)) * .3); };
    const bein = p => { const s = seite(p), a = B(s + '_oberschenkel'), b = B(s + '_unterschenkel'), c = B(s + '_fuss'); const t = p[1] > b[1] ? [a, b] : [b, c]; const u = M.klemm((p[1] - t[0][1]) / (t[1][1] - t[0][1]), 0, 1); return M.lerp(t[0], t[1], u); };
    const weit = (p) => h.off + h.weit * M.stufe(knie + .1 - p[1], 0, .25);
    const falte = (p) => {
      const r = M.rauschen(p[0] * 18, p[1] * 10, p[2] * 18), dk = p[1] - knie;
      let a = .0085 * Math.exp(-((dk / .09) ** 2)) * Math.max(0, Math.sin(dk * 140 + r * 6)) * (p[2] < bein(p)[2] ? 1.2 : .6);
      a += .007 * Math.exp(-(((p[1] - becken + .08) / .07) ** 2)) * Math.max(0, Math.sin((p[1] - Math.abs(p[0]) * .9) * 150 + r * 5)) * (p[2] > 0 ? 1 : .4);
      a += .006 * M.stufe(.3 - p[1], 0, .1) * Math.max(0, Math.sin(p[1] * 190 + r * 7));
      a += .004 * r * r;
      return a * h.falte;
    };
    const naht = p => {
      let d = .0255; const m = bein(p);
      if (p[1] < becken - .02) { if (Math.abs(p[0]) > Math.abs(m[0])) d = Math.min(d, Math.abs(p[2] - m[2])); else d = Math.min(d, Math.abs(p[2] - m[2] + .01)); }
      if (p[2] > m[2] && p[1] > becken - .11) d = Math.min(d, Math.abs(p[0] - (p[1] > becken - .11 ? .014 : 0)));
      if (p[2] < m[2]) d = Math.min(d, Math.abs(p[0]) + Math.max(0, p[1] - becken), Math.abs(p[1] - becken + .012 - Math.abs(p[0]) * .25));
      return Math.min(d, .0255);
    };
    const basis = { feld, abstand: weit, stoff: h.stoff, falte, naht, glatt: 8, halt: .85, kante: true };
    const net = schale(G, basis);
    const stueck = (f, dick, extra) => net.dazu(schale(G, Object.assign({}, basis, { feld: i => Math.min(feld(i), f(i)), abstand: p => weit(p) + dick, falte: null, naht: null, kante: .004, glatt: 6 }, extra)));
    stueck(i => G.P[i][1] - (oben - .042), .0035, { ton: () => 105 });
    if (name !== 'regen') stueck(i => Math.min(G.P[i][1] - (oben - .038), oben - .008 - G.P[i][1]), .0075, { stoff: S.leder, ton: () => 80 });
    if (name !== 'regen') { const y = oben - .023; net.dazu(scheibe([0, y, vornZ(0, y) + h.off + .006], [0, 0, 1], .016, .006, S.metall, naechste(G, q => G.P[q][2] > 0 && armW(G.W[q]) < .2), 4)); }
    const feldt = (s, sdf) => i => { const p = G.P[i]; if (p[0] * s < 0) return -1; return sdf(p, G.N[i]); };
    for (const s of [-1, 1]) {
      const hx = Math.abs(B('L_oberschenkel')[0]);
      if (h.tasche === 'jeans') stueck(feldt(s, (p, n) => n[2] < -.2 ? Math.min(.062 - Math.abs(Math.abs(p[0]) - .085), becken - .03 - p[1], p[1] - (becken - .16)) : -1), .0035, { ton: () => 114, detail: true, naht: p => Math.abs(Math.abs(Math.abs(p[0]) - .085) - .05) });
      if (h.tasche === 'knie') stueck(feldt(s, (p, n) => n[2] > .3 ? .09 - Math.abs(p[1] - knie) : -1), .0035, { ton: () => 92, detail: true });
      if (h.tasche === 'cargo') {
        stueck(feldt(s, (p, n) => n[0] * s > .45 ? Math.min(.09 - Math.abs(p[1] - knie - .16), .1 - Math.abs(p[2] - .01)) : -1), .013, { ton: () => 118, detail: true, kante: .012 });
        stueck(feldt(s, (p, n) => n[0] * s > .45 ? Math.min(.02 - Math.abs(p[1] - knie - .245), .105 - Math.abs(p[2] - .01)) : -1), .017, { ton: () => 100, detail: true });
      }
    }
    teile['hose_' + name] = { netz: net, ziel: [7000, 1600, 250] };
  }

  // ======================= Handschuhe =======================
  for (const [name, g] of Object.entries({ leder: { stoff: S.leder, off: .0022 }, winter: { stoff: S.polster, off: .0048 } })) {
    const feld = i => unterarm(G.W[i]) > .5 ? handweg(G.P[i], G.W[i]) + .04 : -1;
    // unter dem Ärmel liegt der Handschuh eng an, damit er nicht durch das Bündchen ragt
    const eng = (p, W, weit) => { const t = M.stufe(-handweg(p, W) - .002, 0, .012); return weit + (.0028 - weit) * t; };
    const basis = { feld, abstand: (p, W) => eng(p, W, g.off), stoff: g.stoff, glatt: name === 'winter' ? 2 : 1, halt: .9, kante: true, ton: () => name === 'leder' ? 128 : 96, naht: (p, W) => { const x = achse(seite(p)); return Math.min(.0255, Math.abs(M.dot(M.sub(p, x.w), x.d) - .012)); } };
    const net = schale(G, basis);
    net.dazu(schale(G, Object.assign({}, basis, { feld: i => Math.min(feld(i), (name === 'winter' ? .065 : .035) - (handweg(G.P[i], G.W[i]) + .04)), abstand: (p, W) => eng(p, W, g.off + (name === 'winter' ? .006 : .0022)), kante: name === 'winter' ? .009 : .004, glatt: 3, naht: null, ton: () => 80 })));
    if (name === 'leder') for (const s of ['L', 'R']) { const x = achse(s), p = M.add(x.w, M.mul(x.d, -.015)); net.dazu(scheibe(M.add(p, [(s === 'L' ? .034 : -.034), 0, 0]), [s === 'L' ? 1 : -1, 0, 0], .007, .004, S.metall, fest([K.HAND[s].wrist, 1]), 7)); }
    teile['hand_' + name] = { netz: net, ziel: [5600, 1100, 180] };
  }

  // ======================= Schuhe =======================
  function stiefel(art) {
    const o = { leder: { stoff: S.leder, oben: .235, rand: .009, sohle: .024 }, gummi: { stoff: S.gummi, oben: .40, rand: .012, sohle: .018 }, winter: { stoff: S.leder, oben: .27, rand: .018, sohle: .032 } }[art];
    const net = new Netz();
    for (const s of ['L', 'R']) {
      const ids = []; for (let i = 0; i < K.NB; i++) if (G.P[i][0] * (s === 'L' ? 1 : -1) > 0 && beinW(G.W[i]) > .5 && G.P[i][1] < o.oben + .06) ids.push(i);
      const gw = naechste(G, i => ids.includes(i));
      const kn = B(s + '_fuss'), ze = B(s + '_zehen');
      const vor = M.norm([ze[0] - kn[0], 0, ze[2] - kn[2]]), quer = [vor[2], 0, -vor[0]];
      const sv = p => M.dot(M.sub(p, kn), vor), qv = p => M.dot(M.sub(p, kn), quer);
      const fuss = ids.filter(i => G.P[i][1] < .13);
      const s0 = Math.min(...fuss.map(i => sv(G.P[i]))), s1 = Math.max(...fuss.map(i => sv(G.P[i])));
      const seg = 18;
      const stuetz = (pts, c, a) => pts.reduce((m, p) => Math.max(m, (p[0] - c[0]) * Math.cos(a) + (p[1] - c[1]) * Math.sin(a)), 0);
      // Fußteil: Querschnitte entlang der Fußrichtung
      const ringe = [], breiten = [];
      const stellen = [0, .04, .12, .24, .36, .48, .6, .72, .84, .93, 1];
      for (const t of stellen) {
        const x = s0 + (s1 - s0) * t, nah = fuss.filter(i => Math.abs(sv(G.P[i]) - x) < .03);
        const pts = nah.map(i => [qv(G.P[i]), G.P[i][1]]);
        const qm = (Math.max(...pts.map(p => p[0])) + Math.min(...pts.map(p => p[0]))) / 2, oben = Math.min(.125, Math.max(...pts.map(p => p[1])));
        const c = [qm, oben * .42], klein = t === 0 ? .7 : t === 1 ? .72 : 1;
        breiten.push([x, qm, (Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0]))) / 2 + o.rand]);
        ringe.push(Array.from({ length: seg }, (_, j) => {
          const a = j / seg * Math.PI * 2, r = stuetz(pts, c, a) + o.rand;
          let q = c[0] + Math.cos(a) * r * klein, y = c[1] + Math.sin(a) * r * klein;
          y = Math.max(.006, y);
          const rand = t === 0 ? -o.rand * .9 : t === 1 ? o.rand * 1.1 : 0;
          return M.add([kn[0], 0, kn[2]], M.add(M.mul(vor, x + rand), M.add(M.mul(quer, q), [0, y, 0])));
        }));
      }
      net.dazu(loft(ringe, o.stoff, gw, { anfang: true, ende: true, um: true }));
      // Schaft
      const sr = [], hoehen = [.075, .11, .15, .19, o.oben - .012, o.oben].filter((v, i, a) => i === 0 || v > a[i - 1] + .012);
      let letzter;
      for (let h = .19 + .07; h < o.oben - .04; h += .07) hoehen.splice(hoehen.length - 2, 0, h);
      for (const y of hoehen) {
        const nah = ids.filter(i => Math.abs(G.P[i][1] - y) < .03);
        const pts = nah.map(i => [G.P[i][0], G.P[i][2]]);
        const c = [(Math.max(...pts.map(p => p[0])) + Math.min(...pts.map(p => p[0]))) / 2, (Math.max(...pts.map(p => p[1])) + Math.min(...pts.map(p => p[1]))) / 2];
        const zus = o.rand + (art === 'gummi' ? .012 * M.stufe(y, .2, .4) + .004 : .004);
        // Der Schaft muss auch die weiteste Hose samt Falten umschließen
        const hose = ['jeans', 'loden', 'regen', 'tarn'].flatMap(h => teile['hose_' + h].netz.p).filter(p => p[0] * (s === 'L' ? 1 : -1) > 0 && Math.abs(p[1] - y) < .03).map(p => [p[0], p[2]]);
        letzter = { c, y, r: Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2; return Math.max(stuetz(pts, c, a) + zus, stuetz(hose, c, a) + .005); }) };
        sr.push(letzter.r.map((r, j) => [c[0] + Math.cos(j / seg * Math.PI * 2) * r, y, c[1] + Math.sin(j / seg * Math.PI * 2) * r]));
      }
      net.dazu(loft(sr, o.stoff, gw, { um: false }));
      const ringR = (dr, dy) => letzter.r.map((r, j) => [letzter.c[0] + Math.cos(j / seg * Math.PI * 2) * (r + dr), letzter.y + dy, letzter.c[1] + Math.sin(j / seg * Math.PI * 2) * (r + dr)]);
      const wulst = art === 'winter' ? [ringR(.001, -.02), ringR(.014, -.008), ringR(.012, .014), ringR(-.008, .012), ringR(-.012, -.04)] : [ringR(0, -.022), ringR(.005, -.012), ringR(.004, .002), ringR(-.006, 0), ringR(-.008, -.07)];
      net.dazu(loft(wulst, art === 'winter' ? S.wolle : o.stoff, gw, { um: false, ton: art === 'winter' ? 215 : 90 }));
      // Sohle mit Absatz
      const umriss = dy => { const li = [], re = []; breiten.forEach(([x, qm, b], i) => { const e = i === 0 ? -o.rand * 1.2 : i === breiten.length - 1 ? o.rand * 1.5 : 0, bb = b * (i === 0 ? .75 : i === breiten.length - 1 ? .7 : 1) + .006; const p = q => M.add([kn[0], 0, kn[2]], M.add(M.mul(vor, x + e), M.add(M.mul(quer, q), [0, dy, 0]))); re.push(p(qm + bb)); li.unshift(p(qm - bb)); }); return re.concat(li); };
      net.dazu(loft([umriss(-o.sohle), umriss(-o.sohle + .008), umriss(.004), umriss(.012)], S.sohle, gw, { anfang: true, ende: true, um: false }));
      // Schnürung
      if (art !== 'gummi') for (let i = 0; i < 5; i++) {
        const t = .5 - i * .075, x = s0 + (s1 - s0) * t, pts = fuss.filter(j => Math.abs(sv(G.P[j]) - x) < .025).map(j => G.P[j][1]);
        let y = Math.min(.125, Math.max(...pts)) + o.rand + .002, z = x;
        if (i > 2) { y = .12 + (i - 2) * .032; z = Math.max(...ids.filter(j => Math.abs(G.P[j][1] - y) < .02).map(j => sv(G.P[j]))) + o.rand + .006; }
        const c = M.add([kn[0], y, kn[2]], M.mul(vor, z)), n = i > 2 ? M.add(vor, [0, .2, 0]) : [0, 1, 0];
        net.dazu(riemen([[M.add(c, M.mul(quer, -.022)), n], [c, n], [M.add(c, M.mul(quer, .022)), n]], .007, .004, S.canvas, gw, { detail: true, ton: 60 }));
        for (const k2 of [-1, 1]) net.dazu(scheibe(M.add(c, M.mul(quer, k2 * .026)), n, .005, .004, S.metall, gw, 6));
      }
    }
    teile['schuh_' + art] = { netz: net, ziel: [3200, 800, 160], oben: o.oben, sohle: o.sohle };
  }
  ['leder', 'gummi', 'winter'].forEach(stiefel);

  // ======================= Kopf: Hüte, Haare, Bart =======================
  const kp = G.P.map((p, i) => i).filter(i => kopfW(G.W[i]) > .6 && G.P[i][1] > auge[1] - .02);
  const zMin = Math.min(...kp.map(i => G.P[i][2])), zMax = Math.max(...kp.filter(i => G.P[i][1] > auge[1] + .03).map(i => G.P[i][2]));
  const zc = (zMin + zMax) / 2, xMax = Math.max(...kp.filter(i => G.P[i][1] > auge[1] + .045).map(i => Math.abs(G.P[i][0])));
  const ohr = i => Math.abs(G.P[i][0]) > xMax - .012 && Math.abs(G.P[i][1] - auge[1] + .01) < .045 && G.P[i][2] < zc + .025 && G.P[i][2] > zc - .045;
  const kopfFest = fest(['kopf', 1]);
  const ebene = (vorn, hinten) => { const yv = auge[1] + vorn, yh = auge[1] + hinten, m = (yv - yh) / (zMax - zMin); return { n: M.norm([0, 1, -m]), c: [0, (yv + yh) / 2, zc] }; };
  const hoeheUeber = (E, p) => M.dot(M.sub(p, E.c), E.n);
  const hutFeld = E => i => kopfW(G.W[i]) > .4 ? hoeheUeber(E, G.P[i]) : -1;
  const schnittAus = (E, plus) => ({ n: E.n, d: M.dot(E.n, E.c) + (plus || 0) });
  // Kopfradius je Richtung in einer Höhe (für runde Hutformen)
  const kopfring = (y, seg, zus) => {
    const nah = kp.filter(i => !ohr(i) && Math.abs(G.P[i][1] - y) < .02);
    return Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a); let r = .02; for (const i of nah) r = Math.max(r, G.P[i][0] * dx + (G.P[i][2] - zc) * dz); return r + zus; });
  };
  const alsRing = (r, y, c = zc) => r.map((v, j) => { const a = j / r.length * Math.PI * 2; return [Math.sin(a) * v, typeof y === 'function' ? y(a) : y, c + Math.cos(a) * v]; });

  { // Filzhut
    const seg = 32, yb = auge[1] + .052, neig = a => yb + Math.cos(a) * .006;
    const r0 = kopfring(auge[1] + .05, seg, .0165), r1 = kopfring(auge[1] + .075, seg, .0145);
    const oben = kopfoben + .032;
    const kr = [alsRing(r0, neig), alsRing(r1, a => neig(a) + .035), alsRing(r1.map(r => r * .93), oben - .014), alsRing(r1.map(r => r * .8), oben), alsRing(r1.map(r => r * .45), oben - .01), alsRing(r1.map(r => r * .12), oben - .018)];
    const net = loft(kr, S.filz, kopfFest, { um: false, ende: true });
    net.dazu(loft([alsRing(r0.map(r => r + .0015), a => neig(a) + .004), alsRing(r0.map(r => r + .0035), a => neig(a) + .028)], S.leder, kopfFest, { um: false, ton: 75 }));
    const br = (d, dy) => r0.map((r, j) => { const a = j / seg * Math.PI * 2; return [Math.sin(a) * (r + d), neig(a) + dy - d * .12 + Math.abs(Math.sin(a)) * d * .22, zc + Math.cos(a) * (r + d * (1 + .18 * Math.cos(a) ** 2))]; });
    net.dazu(loft([br(-.002, .006), br(.05, .004), br(.062, .002), br(.06, -.004), br(-.004, -.004)], S.filz, kopfFest, { um: false, ton: 108 }));
    teile.kopf_filzhut = { netz: net, ziel: [1600, 500, 110], schnitt: schnittAus({ n: [0, 1, 0], c: [0, yb, zc] }, -.006) };
  }
  const schirm = (E, stoff, lang, ton) => {
    // Schirm: an der Vorderkante der Kappe
    const ringe = [];
    const yv = E.c[1] - (E.n[2] / E.n[1]) * (zMax - zc);
    const r = kopfring(yv + .008, 32, .0135);
    const bogen = (vor, dy) => { const o = []; for (let j = -7; j <= 7; j++) { const a = j / 7 * 1.1, k2 = (j + 32) % 32, rr = r[k2]; const f = Math.pow(Math.max(0, Math.cos(a / 1.1 * Math.PI / 2)), .6); const aa = k2 / 32 * Math.PI * 2; o.push([Math.sin(aa) * (rr + vor * f * .5), yv + .006 + dy - vor * f * .16 - (Math.abs(j) / 7) ** 2 * .006, zc + Math.cos(aa) * (rr - .004) + vor * f]); } return o; };
    ringe.push(bogen(0, .004), bogen(lang * .6, .004), bogen(lang, .002), bogen(lang, -.003), bogen(lang * .6, -.001), bogen(0, -.002));
    return loft(ringe, stoff, kopfFest, { offen: true, um: true, ton });
  };
  for (const [name, o] of Object.entries({
    schirm: { stoff: S.jeans, E: ebene(.042, -.015), off: .0115, ton: 70, lang: .075 },
    tarnm: { stoff: S.wald, E: ebene(.042, -.02), off: .0125, ton: 128, lang: .062 },
    wollm: { stoff: S.wolle, E: ebene(.04, -.05), off: .0125, ton: 70 }
  })) {
    const basis = { feld: hutFeld(o.E), abstand: p => o.off + (name === 'wollm' ? .012 * M.stufe(p[1], auge[1] + .08, kopfoben) : .004 * M.stufe(p[1], auge[1] + .07, kopfoben)), stoff: o.stoff, glatt: 12, halt: .9, kante: .006, ton: () => o.ton, naht: p => Math.min(.0255, Math.abs(p[0]), Math.abs(p[2] - zc)) };
    const net = schale(G, basis);
    net.dazu(schale(G, Object.assign({}, basis, { feld: i => Math.min(hutFeld(o.E)(i), (name === 'wollm' ? .034 : .018) - hoeheUeber(o.E, G.P[i])), abstand: () => o.off + (name === 'wollm' ? .0065 : .002), naht: null, ton: () => o.ton - 18 })));
    if (o.lang) net.dazu(schirm(o.E, o.stoff, o.lang, o.ton));
    if (name === 'schirm') net.dazu(scheibe([0, kopfoben + o.off + .003, zc], [0, 1, 0], .009, .005, o.stoff, kopfFest, 8));
    teile['kopf_' + name] = { netz: net, ziel: [1800, 440, 90], schnitt: schnittAus(o.E, .002) };
  }
  { // Gesichtsnetz (eigenes Teil, durchbrochen)
    const seg = 32, y0 = auge[1] + .048;
    const r0 = kopfring(auge[1] + .045, seg, .026);
    const stufen = [[y0, 0, 0], [auge[1], .032, .006], [auge[1] - .07, .03, .012], [hals[1] + .01, .022, .012], [hals[1] - .07, .075, .0]];
    const ringe = stufen.map(([y, zus, vor]) => r0.map((r, j) => { const a = j / seg * Math.PI * 2, fr = Math.max(0, Math.cos(a)); return [Math.sin(a) * (r + zus * (.4 + .6 * fr)), y - (y < hals[1] ? .02 * Math.abs(Math.sin(a)) : 0), zc + Math.cos(a) * (r + zus * fr * 1.3) + vor * fr * fr]; }));
    const gw = p => p[1] > hals[1] + .02 ? [[BI('kopf'), 1]] : p[1] > hals[1] - .02 ? [[BI('kopf'), .5], [BI('hals'), .5]] : [[BI('brust'), .8], [BI('hals'), .2]];
    const net = loft(ringe, S.wald, gw, { um: true });
    teile.netz = { netz: net, ziel: [320, 120, 40] };
  }

  // Haare: mehrere dünne Lagen auf der Kopfhaut, äußere Lagen durchbrochen (Maske = Lage)
  const hl = a => { const t = Math.abs(a) / Math.PI; const pkte = sex === 'm' ? [[0, .079], [.14, .074], [.24, .08], [.33, .03], [.37, -.02], [.41, -.02], [.45, .018], [.53, .028], [.62, -.008], [.75, -.058], [1, -.066]] : [[0, .08], [.18, .072], [.3, .045], [.38, -.005], [.43, -.01], [.47, .016], [.53, .022], [.62, -.02], [.75, -.068], [1, -.074]]; for (let i = 1; i < pkte.length; i++) if (t <= pkte[i][0]) { const [a0, v0] = pkte[i - 1], [a1, v1] = pkte[i]; return v0 + (v1 - v0) * (t - a0) / (a1 - a0); } return -.06; };
  // um das Ohr bleibt ein rundes Stück frei
  const haarFeld = i => { if (kopfW(G.W[i]) < .35) return -.01; const p = G.P[i]; let f = haarAb(p); if (Math.abs(p[0]) > xMax - .02) f = Math.min(f, (Math.hypot((p[1] - auge[1] + .014) / .034, (p[2] - zc + .012) / .024) - 1) * .02); return f; };
  const haarAb = p => p[1] - auge[1] - hl(Math.atan2(p[0], p[2] - zc)) + .007 * (M.rauschen(p[0] * 160, p[1] * 160, p[2] * 160) - .5);
  const lagen = (abst, opt = {}) => {
    const net = new Netz();
    abst.forEach((d, L) => net.dazu(schale(G, { feld: haarFeld, abstand: (p, W) => { const oben = M.stufe(p[1], auge[1] + .03, kopfoben - .02); return (d * (1 + (opt.oben || 0) * oben)) * M.stufe(p[1] - auge[1] - hl(Math.atan2(p[0], p[2] - zc)), 0, .02) + .0012 + L * .0006 + (opt.scheitel && oben > .5 ? .006 * L / abst.length * (p[0] > .03 ? 1 : .3) : 0); }, stoff: S.haar, glatt: 3, halt: .9, naht: p => Math.min(.0255, 1.6 * Math.max(0, haarAb(p))), maske: () => 40 + L * 45, ton: p => 118 + Math.round(20 * M.rauschen(p[0] * 40, p[1] * 15, p[2] * 40)) })));
    return net;
  };
  // Haarvorhang (Bob, lang) und Pferdeschwanz
  const haarGew = p => p[1] > auge[1] - .08 ? [[BI('kopf'), 1]] : p[1] > hals[1] - .03 ? [[BI('kopf'), .55], [BI('hals'), .45]] : [[BI('brust'), .75], [BI('hals'), .25]];
  const vorhang = (laenge, weite) => {
    const seg = 26, a0 = 1.2, ebenen = 9, r = kopfring(auge[1] + .04, 64, .017);
    const net = new Netz();
    for (const L of [0, 1]) {
      const ringe = [];
      for (let e = 0; e <= ebenen; e++) {
        const t = e / ebenen;
        ringe.push(Array.from({ length: seg + 1 }, (_, j) => {
          const a = a0 + (Math.PI * 2 - 2 * a0) * j / seg, rr = r[Math.round(a / (Math.PI * 2) * 64) % 64];
          const y = auge[1] + .065 - t * laenge - Math.max(0, Math.cos(a)) * .02;
          let rad = rr + Math.sin(t * 2.6) * weite + L * .005 - (t > .85 ? .008 : 0) + .004 * M.rauschen(a * 9, t * 3, L);
          let x = Math.sin(a) * rad, z = zc + Math.cos(a) * rad;
          if (y < hals[1] - .02) z = Math.min(z, hintenZ(x * .6, y) - .025 - L * .005);
          if (y < hals[1] + .02) x *= 1 - .25 * t;
          return [x, y, z];
        }));
      }
      const n = loft(ringe, S.haar, haarGew, { offen: true, um: false });
      n.a.forEach((a, i) => { a[3] = L ? 130 : 40; a[1] = 118 + Math.round(22 * M.rauschen(n.p[i][0] * 40, n.p[i][1] * 6, n.p[i][2] * 40)); });
      net.dazu(n);
    }
    return net;
  };
  if (sex === 'm') {
    teile.haar_1 = { netz: lagen([.001, .004, .007, .0095]), ziel: [3600, 750, 130] };
    teile.haar_2 = { netz: lagen([.003, .009, .014, .019], { oben: .6, scheitel: true }), ziel: [4200, 800, 130] };
    teile.haar_3 = { netz: lagen([.0005, .0018]), ziel: [1600, 500, 120] };
  } else {
    const zopf = lagen([.003, .007, .011]);
    const pfad = [[auge[1] + .02, zMin - .005, .028], [auge[1] - .01, zMin - .045, .038], [auge[1] - .07, zMin - .052, .042], [auge[1] - .15, zMin - .03, .033], [auge[1] - .22, zMin - .022, .02], [auge[1] - .27, zMin - .025, .006]];
    const tail = loft(pfad.map(([y, z, r], i) => Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2, q = r * (1 + .16 * Math.sin(j * 4 + i)); return [Math.cos(a) * q, y + Math.sin(a) * q * .45, Math.min(z + Math.sin(a) * q * .8, i > 2 ? hintenZ(0, y) - .02 : 1)]; })), S.haar, haarGew, { um: true, ende: true, anfang: true });
    tail.a.forEach(a => (a[3] = 20));
    zopf.dazu(tail);
    zopf.dazu(scheibe([0, auge[1] + .015, zMin - .016], [0, -.3, -1], .024, .02, S.canvas, kopfFest, 10));
    teile.haar_1 = { netz: zopf, ziel: [4000, 800, 140] };
    const bob = lagen([.004, .01, .015]); bob.dazu(vorhang(.19, .014)); teile.haar_2 = { netz: bob, ziel: [4200, 850, 140] };
    const lang = lagen([.004, .009, .014]); lang.dazu(vorhang(.36, .022)); teile.haar_3 = { netz: lang, ziel: [4400, 900, 150] };
  }
  if (sex === 'm') {
    const mund = (() => { let s = [0, 0, 0], n = 0; for (let i = 0; i < K.NB; i++) if (lip[i] > .5) { s = M.add(s, G.P[i]); n++; } return M.mul(s, 1 / n); })();
    const bartFeld = (art) => i => {
      const p = G.P[i]; if (kopfW(G.W[i]) < .3 || lip[i] > .12) return -.01;
      if (p[2] < zc + .012) return -.01;
      const lipab = Math.hypot(Math.max(0, Math.abs(p[0]) - .026), p[1] - mund[1], 0);
      if (art === 'schnauz') return Math.min(p[1] - mund[1] - .006, mund[1] + .022 - p[1], .033 - Math.abs(p[0]), p[2] - mund[2] + .02);
      const oben = mund[1] - .004 + M.stufe(Math.abs(p[0]), .03, .06) * .035 + (Math.abs(p[0]) < .032 && p[1] > mund[1] + .006 && p[1] < mund[1] + .022 && p[2] > mund[2] - .022 ? .027 : 0);
      return Math.min(oben - p[1], p[1] - (auge[1] - .145), p[2] - zc - .012, lipab - .009);
    };
    const kopfIds = G.P.map((p, i) => i).filter(i => kopfW(G.W[i]) > .3 && G.P[i][1] < auge[1]);
    const naechsterKopf = p => { let b = kopfIds[0], bd = 9; for (const i of kopfIds) { const q = G.P[i], d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
    for (const [name, o] of Object.entries({ voll: [.0016, .0045, .0075], schnauz: [.002, .005, .0075] })) {
      const net = new Netz();
      o.forEach((d, L) => net.dazu(schale(G, { feld: bartFeld(name), abstand: () => d, stoff: S.haar, naht: p => Math.min(.0255, .003 + 3 * Math.max(0, bartFeld(name)(naechsterKopf(p)))), glatt: 2, halt: .9, maske: () => 50 + L * 40, ton: p => 112 + Math.round(30 * M.rauschen(p[0] * 90, p[1] * 40, p[2] * 90)) })));
      teile['bart_' + name] = { netz: net, ziel: [1400, 300, 60] };
    }
  }

  // Gurte liegen außen auf jeder Jacke
  let jp = null;
  const aussen = (x, y) => (jp || (jp = ['wolle', 'loden', 'regen', 'tarn', 'warn'].flatMap(j => teile['jacke_' + j].netz.p))).reduce((z, q) => (Math.abs(q[0] - x) < .024 && Math.abs(q[1] - y) < .024 ? Math.max(z, q[2]) : z), vornZ(x, y)) + .006;
  // ======================= Rucksack =======================
  {
    const net = new Netz(), gwT = naechste(G, i => armW(G.W[i]) < .2 && kopfW(G.W[i]) < .2);
    const y0 = becken + .12, y1 = hals[1] - .09, seg = 20, ringe = [];
    const form = [[0, .72, .75], [.06, .95, .95], [.3, 1, 1], [.62, .97, .92], [.82, .88, .75], [.95, .72, .52], [1, .5, .3]];
    let zr = 1e9; for (let i = 0; i <= 6; i++) zr = Math.min(zr, hintenZ(.07, y0 + (y1 - y0) * i / 6));
    const sr = .03; // Abstand zum Rücken (Platz für die dickste Jacke)
    for (const [t, b, t2] of form) {
      const y = y0 + (y1 - y0) * t, rz = zr - sr;
      ringe.push(Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = .55; const x = Math.sign(c) * Math.abs(c) ** e * .14 * b, z = Math.sign(s) * Math.abs(s) ** e * .075 * t2; return [x, y + .006 * M.rauschen(j, t * 9, 1), rz - .075 * t2 + z]; }));
    }
    const sackGew = fest(['brust', .6], ['wirbel2', .4]);
    net.dazu(loft(ringe, S.canvas, sackGew, { anfang: true, ende: true, um: false }));
    // Außentasche und Deckel
    const fl = (yy, b, t, d) => Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .5 * b, yy, zr - sr - .15 - d + Math.sign(s) * Math.abs(s) ** .6 * t]; });
    net.dazu(loft([fl(y0 + .03, .06, .012, 0), fl(y0 + .06, .095, .03, 0), fl(y0 + .15, .092, .028, 0), fl(y0 + .175, .07, .014, 0)], S.canvas, sackGew, { anfang: true, ende: true, ton: 108 }));
    for (const s of [-1, 1]) {
      net.dazu(riemen([[[s * .06, y1 + .004, zr - sr - .05], [0, 1, 0]], [[s * .06, y1 - .03, zr - sr - .15], [0, .5, -1]], [[s * .06, y0 + .19, zr - sr - .162], [0, 0, -1]]], .024, .006, S.leder, sackGew, { ton: 90 }));
      // Träger über die Schulter nach vorn
      const x = s * (sex === 'm' ? .1 : .085), ab = .027, pfad = [];
      pfad.push([[x, y1 - .02, zr - sr - .01], [0, .6, -.8]]);
      pfad.push([[x, hals[1] - .055, hintenZ(x, hals[1] - .08) - ab], [0, .5, -1]]);
      let ys = 0; for (let i = 0; i < K.NB; i++) { const p = G.P[i]; if (Math.abs(p[0] - x) < .02 && armW(G.W[i]) < .5 && kopfW(G.W[i]) < .5 && p[1] < hals[1] + .03) ys = Math.max(ys, p[1]); }
      pfad.push([[x, ys + ab, hals[2] - .03], [0, 1, -.2]]);
      pfad.push([[x, ys + ab - .012, hals[2] + .035], [0, 1, .5]]);
      for (const y of [hals[1] - .11, hals[1] - .15, hals[1] - .19, hals[1] - .235, hals[1] - .28]) pfad.push([[x * 1.08, y, aussen(x * 1.08, y) + .002], [0, 0, 1]]);
      pfad.push([[s * .15, y0 + .09, vornZ(s * .12, y0 + .09) * .5 + ab * .5], [s, 0, .5]]);
      pfad.push([[s * .125, y0 + .06, zr - sr - .02], [s, 0, -.4]]);
      net.dazu(riemen(pfad, .042, .008, S.canvas, gwT, { ton: 90 }));
      net.dazu(scheibe([x * 1.08, hals[1] - .2, vornZ(x, hals[1] - .2) + ab + .009], [0, 0, 1], .016, .007, S.plastik, gwT, 4));
    }
    teile.rucksack = { netz: net, ziel: [2200, 420, 90] };
  }
  // ======================= Fernglas am Gurt =======================
  {
    const net = new Netz(), gwG = fest(['fernglas', 1]);
    const c = k.knochen[BI('fernglas')].h;
    const rohr = (cx, teileR, stoff) => loft(teileR.map(([dy, r]) => Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2; return [c[0] + cx + Math.cos(a) * r, c[1] + dy, c[2] + Math.sin(a) * r]; })), stoff, gwG, { anfang: true, ende: true, um: true });
    for (const s of [-1, 1]) {
      net.dazu(rohr(s * .033, [[-.062, .027], [-.05, .029], [-.012, .026], [.0, .021], [.045, .021], [.06, .017]], S.gummi));
      net.dazu(rohr(s * .033, [[.06, .019], [.078, .018]], S.plastik));
      net.dazu(rohr(s * .033, [[-.066, .023], [-.062, .023]], S.glas));
    }
    net.dazu(rohr(0, [[-.02, .011], [.03, .011]], S.plastik));
    net.dazu(riemen([[[c[0] - .033, c[1] - .005, c[2]], [0, 0, 1]], [[c[0] + .033, c[1] - .005, c[2]], [0, 0, 1]]], .03, .014, S.gummi, gwG, {}));
    for (const s of [-1, 1]) {
      const vorne = [.1, .15, .2].map(dy => c[1] + dy).filter(y => y < hals[1] - .08);
      const pts = [[[s * .055, c[1] + .035, c[2]], [0, 0, 1], 1]].concat(vorne.map(y => [[s * .072, y, aussen(s * .072, y)], [0, 0, 1], .5]), [[[s * .068, hals[1] - .05, aussen(s * .068, hals[1] - .05)], [0, .3, 1], 0], [[s * .062, hals[1] + .022, hals[2] + .004], [s, .6, 0], 0], [[s * .02, hals[1] + .035, hals[2] - .062], [0, .3, -1], 0]]);
      const gw = p => { const g = M.stufe(p[1], c[1] + .02, c[1] + .2); const u = 1 - g; return p[1] > hals[1] ? [[BI('hals'), 1]] : [[BI('fernglas'), u], [BI('brust'), g]]; };
      net.dazu(riemen(pts.map(q => [q[0], q[1]]), .012, .004, S.leder, gw, { ton: 85 }));
    }
    teile.fernglas = { netz: net, ziel: [1100, 240, 50] };
  }
  return { teile, maske: { hals: hals[1], auge: auge[1], becken, knie } };
}
module.exports = { alle, S };
