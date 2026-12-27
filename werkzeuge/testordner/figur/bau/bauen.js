'use strict';
// node bauen.js  → test/figur/daten/*.bin   (MH=<makehuman/data>, MESHOPT=<Pfad zu meshoptimizer>)
const fs = require('fs'), path = require('path');
const K = require('./koerper.js'), KL = require('./kleider.js'), M = require('./mathe.js');
const ZIEL = path.join(__dirname, '../../../../test/figur/daten');
const MO = process.env.MESHOPT || '/home/user/ext/node_modules/meshoptimizer/index.js';

(async () => {
  const { MeshoptSimplifier: S } = await import(MO);
  await S.ready;
  fs.mkdirSync(ZIEL, { recursive: true });
  const info = {};
  const schreibe = (name, kopf, felder) => {
    const teile = []; let off = 0; kopf.f = {};
    for (const [n, a] of felder) { kopf.f[n] = [a.constructor.name, off, a.length]; const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); teile.push(b, Buffer.alloc((4 - b.length % 4) % 4)); off += b.length + (4 - b.length % 4) % 4; }
    let j = Buffer.from(JSON.stringify(kopf)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]);
    const l = Buffer.alloc(4); l.writeUInt32LE(j.length);
    fs.writeFileSync(path.join(ZIEL, name + '.bin'), Buffer.concat([l, j, ...teile]));
  };
  const Q = 8000, i16 = v => Math.round(M.klemm(v * Q, -32767, 32767));
  for (const sex of ['m', 'f']) {
    const k = K.koerper(sex);
    const { teile, maske } = KL.alle(k);
    info[sex] = {};
    for (const [name, t] of Object.entries(teile)) {
      const n = t.netz, nv = n.p.length;
      if (nv > 65535) throw new Error(name + ' zu groß ' + nv);
      const pos = new Float32Array(nv * 3); n.p.forEach((p, i) => pos.set(p, i * 3));
      // Attribute für die Vereinfachung: Normale, Stoff
      const att = new Float32Array(nv * 4); n.n.forEach((v, i) => att.set([v[0], v[1], v[2], n.a[i][0]], i * 4));
      const voll = []; const grob = [];
      n.F.forEach((f, i) => { voll.push(...f); if (!n.detail[i]) grob.push(...f); });
      const lod = [voll, grob, grob].map((src, L) => {
        const ziel = t.ziel[L] * 3; if (src.length <= ziel) return Uint16Array.from(src);
        const ind = Uint32Array.from(src);
        let [r] = S.simplifyWithAttributes(ind, pos, 3, att, 4, [.4, .4, .4, 2], null, ziel, L ? .2 : .02, L ? [] : ['LockBorder']);
        if (!L && r.length > ziel * 1.15) [r] = S.simplifyWithAttributes(ind, pos, 3, att, 4, [.3, .3, .3, 2], null, ziel, .05, []);
        if (L && r.length > ziel * 1.15) [r] = S.simplifyWithAttributes(ind, pos, 3, att, 4, [.02, .02, .02, 1], null, ziel, 1, ['Prune']);
        if (L && r.length > ziel * 1.3) [r] = S.simplifySloppy(ind, pos, 3, null, ziel, 1);
        return Uint16Array.from(r);
      });
      const P = new Int16Array(nv * 3), N = new Int8Array(nv * 4), JI = new Uint8Array(nv * 4), JW = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4), BID = new Uint16Array(nv);
      for (let i = 0; i < nv; i++) {
        for (let c = 0; c < 3; c++) { P[i * 3 + c] = i16(n.p[i][c]); N[i * 4 + c] = Math.round(n.n[i][c] * 127); }
        const w = n.w[i]; let rest = 255;
        w.forEach(([b, g], c) => { const v = c === w.length - 1 ? rest : Math.min(rest, Math.round(g * 255)); JI[i * 4 + c] = b; JW[i * 4 + c] = v; rest -= v; });
        A.set(n.a[i].map(v => M.klemm(Math.round(v), 0, 255)), i * 4); BID[i] = n.bid[i];
      }
      const felder = [['pos', P], ['nrm', N], ['ji', JI], ['jw', JW], ['at', A], ['bid', BID], ['i0', lod[0]], ['i1', lod[1]], ['i2', lod[2]]];
      if (name === 'haut') { const b = new Int16Array(nv * 3); for (let i = 0; i < nv; i++) if (n.a[i][0] === 0 || n.a[i][3] === 255) for (let c = 0; c < 3; c++) b[i * 3 + c] = i16(k.blinz[n.bid[i]][c]); felder.push(['blinz', b]); }
      schreibe(sex + '_' + name, { nv, saum: t.saum, oben: t.oben, sohle: t.sohle, schnitt: t.schnitt }, felder);
      info[sex][name] = lod.map(a => a.length / 3);
    }
    // Grunddaten: Skelett, Augen, Gesichter
    const gesichter = k.gesichter.map(G => { const id = [], d = []; const wim = new Set(K.wimpern().flat()); for (let i = 0; i < k.V.length; i++) { if (i >= K.NB && !wim.has(i)) continue; const v = M.sub(G[i], k.V[i]); if (M.len(v) > 3e-4) { id.push(i); d.push(i16(v[0]), i16(v[1]), i16(v[2])); } } return { id, d, augen: ['l', 'r'].map(s => { const ids = [...new Set(K.G['helper-' + s + '-eye'].flat())]; const m = [0, 0, 0]; for (const i of ids) for (let c = 0; c < 3; c++) m[c] += G[i][c] / ids.length; return m; }) }; });
    const felder = []; gesichter.forEach((g, i) => felder.push(['id' + i, Uint16Array.from(g.id)], ['d' + i, Int16Array.from(g.d)]));
    schreibe(sex + '_basis', { knochen: k.knochen.map(b => ({ n: b.n, p: b.p, h: b.h.map(x => +x.toFixed(5)), t: b.t.map(x => +x.toFixed(5)) })), augenR: k.augen[0].r, augen: gesichter.map(g => g.augen), maske }, felder);
  }
  let gesamt = 0; for (const f of fs.readdirSync(ZIEL)) gesamt += fs.statSync(path.join(ZIEL, f)).size;
  for (const s of ['m', 'f']) console.log(s, Object.entries(info[s]).map(([n, l]) => n + ' ' + l.join('/')).join(' | '));
  console.log('Daten gesamt', (gesamt / 1e6).toFixed(2), 'MB');
})();
