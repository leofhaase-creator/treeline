'use strict';
// FIGUR – Körper mit Skelett und Kleidung. Einziger globaler Name für die Figur (dazu FIGUR_WERTE, FIGUR_STOFF).
// FIGUR.bauen(auswahl) → Promise · FIGUR.anziehen(teil) · FIGUR.bewegung(name) · FIGUR.werte(jahreszeit) · FIGUR.update(dt, kamera)
const FIGUR = (() => {
  const Q = 8000, W = FIGUR_WERTE;
  const F = { pfad: ((typeof window !== 'undefined' && window.TL_BASIS) || '') + 'models/figur/', objekt: null, auswahl: null, stufe: 0, stufeFest: null, teile: {}, basis: {}, knochen: {}, liste: [], ichSicht: false, zeit: 0, dreiecke: [0, 0, 0] };
  const START = { geschlecht: 'm', gesicht: 0, haut: 0, haar: 1, haarfarbe: 0, bart: 1, kopf: 'filzhut', jacke: 'loden', hose: 'loden', hand: 'ohne', schuh: 'leder', rucksack: false, fernglas: true };
  let mats = null, netze = [], augen = null, netzTuch = null, wartet = 0;
  const cache = {};

  function lade(name) {
    if (cache[name]) return cache[name];
    return (cache[name] = fetch(F.pfad + name + '.bin').then(r => { if (!r.ok) throw new Error('Datei fehlt: ' + name); return r.arrayBuffer(); }).then(buf => {
      const n = new DataView(buf).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = { kopf };
      for (const [k, [typ, off, len]] of Object.entries(kopf.f)) o[k] = new self[typ](buf, 4 + n + off, len);
      return o;
    }).catch(e => { delete cache[name]; throw e; }));
  }
  function pruefe(a) {
    const o = Object.assign({}, START, a || {});
    if (o.geschlecht !== 'f') o.geschlecht = 'm';
    for (const p of ['kopf', 'jacke', 'hose', 'hand', 'schuh']) if (!W.teile[p][o[p]]) o[p] = START[p];
    o.gesicht = Math.max(0, Math.min(2, o.gesicht | 0)); o.haut = Math.max(0, Math.min(2, o.haut | 0));
    o.haar = Math.max(1, Math.min(3, o.haar | 0)); o.haarfarbe = Math.max(0, Math.min(3, o.haarfarbe | 0)); o.bart = Math.max(0, Math.min(3, o.bart | 0));
    o.rucksack = !!o.rucksack; o.fernglas = !!o.fernglas;
    return o;
  }
  // welche Dateien die Auswahl braucht (nur Getragenes)
  function liste(a) {
    const l = [];
    const nimm = (name, extra) => l.push(Object.assign({ datei: a.geschlecht + '_' + name, name }, extra));
    nimm('haut', { art: 'haut' });
    const j = a.jacke === 'schnee' ? 'tarn' : a.jacke, h = a.hose === 'schnee' ? 'tarn' : a.hose;
    nimm('jacke_' + j, { art: 'jacke', stoff: a.jacke === 'schnee' ? [4, 5] : null });
    nimm('hose_' + h, { art: 'hose', stoff: a.hose === 'schnee' ? [4, 5] : null });
    nimm('schuh_' + a.schuh, { art: 'schuh' });
    if (a.hand !== 'ohne') nimm('hand_' + a.hand, { art: 'hand' });
    if (a.kopf !== 'ohne') nimm('kopf_' + a.kopf, { art: 'kopf', stoff: a.kopf === 'tarnm' && a.jacke === 'schnee' ? [4, 5] : null });
    nimm('haar_' + a.haar, { art: 'haar' });
    if (a.geschlecht === 'm' && a.bart > 1) nimm(a.bart === 2 ? 'bart_voll' : 'bart_schnauz', { art: 'bart' });
    if (a.rucksack) nimm('rucksack', { art: 'rucksack' });
    if (a.fernglas) nimm('fernglas', { art: 'fernglas' });
    if (a.kopf === 'tarnm') nimm('netz', { art: 'netz', stoff: a.jacke === 'schnee' ? [4, 5] : null });
    // Eigene Sicht: nichts, was am Kopf sitzt
    return F.ichSicht ? l.filter(x => !['kopf', 'haar', 'bart', 'netz', 'fernglas'].includes(x.art)) : l;
  }

  function skelett(basis) {
    const k = basis.kopf.knochen, bones = k.map(b => { const x = new THREE.Bone(); x.name = b.n; return x; });
    k.forEach((b, i) => { const p = b.p < 0 ? [0, 0, 0] : k[b.p].h; bones[i].position.set(b.h[0] - p[0], b.h[1] - p[1], b.h[2] - p[2]); if (b.p >= 0) bones[b.p].add(bones[i]); });
    const wurzel = new THREE.Group(); wurzel.add(bones[0]); wurzel.updateMatrixWorld(true);
    const skel = new THREE.Skeleton(bones);
    const map = {}; bones.forEach((x, i) => (map[x.name] = { bone: x, ruhe: new THREE.Vector3(...k[i].h), ende: new THREE.Vector3(...k[i].t), eltern: k[i].p < 0 ? null : k[k[i].p].n, i }));
    return { wurzel, bones, skel, map };
  }

  // Teile zu einem Netz je Entfernungsstufe zusammenfügen
  function zusammen(quellen, stufe, gesicht, basis, mitMorph) {
    let nv = 0, ni = 0; for (const q of quellen) { nv += q.d.kopf.nv; ni += q.d['i' + stufe].length; }
    const pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), ji = new Uint16Array(nv * 4), jw = new Uint8Array(nv * 4), at = new Uint8Array(nv * 4), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni), blinz = mitMorph ? new Float32Array(nv * 3) : null;
    // Gesichtsform: Verschiebung je Körperpunkt
    const gid = basis['id' + gesicht], gd = basis['d' + gesicht], gmap = new Map(); for (let i = 0; i < gid.length; i++) gmap.set(gid[i], i);
    let ov = 0, oi = 0; const teil = new Uint8Array(nv);
    for (const [qi, q] of quellen.entries()) {
      const d = q.d, n = d.kopf.nv; teil.fill(qi, ov, ov + n);
      for (let i = 0; i < n; i++) {
        const g = gmap.get(d.bid[i]);
        const kopfig = q.art === 'haut' || q.art === 'haar' || q.art === 'bart' || q.art === 'kopf';
        for (let c = 0; c < 3; c++) pos[(ov + i) * 3 + c] = d.pos[i * 3 + c] / Q + (kopfig && g !== undefined && d.pos[i * 3 + 1] / Q > basis.kopf.maske.hals ? gd[g * 3 + c] / Q : 0);
        if (mitMorph && d.blinz) for (let c = 0; c < 3; c++) blinz[(ov + i) * 3 + c] = d.blinz[i * 3 + c] / Q;
      }
      nrm.set(d.nrm, ov * 4); at.set(d.at, ov * 4); jw.set(d.jw, ov * 4);
      for (let i = 0; i < n * 4; i++) ji[ov * 4 + i] = d.ji[i];
      if (q.stoff) for (let i = 0; i < n; i++) if (at[(ov + i) * 4] === q.stoff[0]) at[(ov + i) * 4] = q.stoff[1];
      const ind = d['i' + stufe];
      for (let i = 0; i < ind.length; i += 3) {
        const a = ind[i], b = ind[i + 1], c = ind[i + 2];
        if (q.weg && q.weg(d, a, b, c)) continue;
        idx[oi++] = a + ov; idx[oi++] = b + ov; idx[oi++] = c + ov;
      }
      ov += n;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(ji, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(jw, 4, true));
    geo.setAttribute('at', new THREE.BufferAttribute(at, 4, true));
    geo.setIndex(new THREE.BufferAttribute(idx.subarray(0, oi), 1));
    if (mitMorph) { geo.morphTargetsRelative = true; geo.morphAttributes.position = [new THREE.BufferAttribute(blinz, 3)]; }
    geo.userData = { teil, arten: quellen.map(q => q.art) };
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 2.5);
    return geo;
  }

  // Regeln: was die äußere Schicht verdeckt, wird innen weggelassen
  function regeln(q, a, daten, ki) {
    const jacke = daten.find(x => x.art === 'jacke'), schuh = daten.find(x => x.art === 'schuh'), hut = daten.find(x => x.art === 'kopf');
    const y = (d, i) => d.pos[i * 3 + 1] / Q;
    const armIdx = new Set(); for (const [n, v] of Object.entries(ki.map)) if (/arm|elbow|wrist|thumb|point|middle|ring|pink|palm|dreh/.test(n)) armIdx.add(v.i);
    const amArm = (d, i) => { let s = 0; for (let c = 0; c < 4; c++) if (armIdx.has(d.ji[i * 4 + c])) s += d.jw[i * 4 + c]; return s > 140; };
    const hutHat = daten.find(x => x.art === 'kopf');
    if (hutHat) { const s = hutHat.d.kopf.schnitt, b = F.basis.kopf; s.kopf = b.augen[0][0][1] + .02; s.mitte = b.augen[0][0][2] - .085; }
    for (const t of daten) {
      t.weg = null;
      if (t.art === 'hose') {
        const oben = jacke.d.kopf.saum + .022, unten = schuh.d.kopf.oben - .012;
        t.weg = (d, a0, b, c) => (y(d, a0) > oben && y(d, b) > oben && y(d, c) > oben) || (y(d, a0) < unten && y(d, b) < unten && y(d, c) < unten);
      }
      if (t.art === 'haut' && a.hand !== 'ohne') t.weg = (d, a0, b, c) => amArm(d, a0) || amArm(d, b) || amArm(d, c);
      if (t.art === 'haar' && hut) {
        // Haar unter dem Hut an den Kopf drücken statt abschneiden: kein Spalt, nichts ragt durch
        const s = hut.d.kopf.schnitt, d = t.d, pos = d.pos.slice(), c = [0, s.kopf, s.mitte];
        for (let i = 0; i < d.kopf.nv; i++) {
          const ue = (d.pos[i * 3] * s.n[0] + d.pos[i * 3 + 1] * s.n[1] + d.pos[i * 3 + 2] * s.n[2]) / Q - s.d, k = Math.max(0, Math.min(1, (ue + .008) / .014)) * .24;
          if (k > 0) for (let j = 0; j < 3; j++) pos[i * 3 + j] = Math.round(c[j] * Q + (d.pos[i * 3 + j] - c[j] * Q) * (1 - k));
        }
        t.d = Object.assign({}, d, { pos });
        t.weg = (d, a0, b, c2) => Math.min((d.pos[a0 * 3] * s.n[0] + d.pos[a0 * 3 + 1] * s.n[1] + d.pos[a0 * 3 + 2] * s.n[2]) / Q, (d.pos[b * 3] * s.n[0] + d.pos[b * 3 + 1] * s.n[1] + d.pos[b * 3 + 2] * s.n[2]) / Q, (d.pos[c2 * 3] * s.n[0] + d.pos[c2 * 3 + 1] * s.n[1] + d.pos[c2 * 3 + 2] * s.n[2]) / Q) - s.d > .06;
      }
    }
  }

  function augenNetz(basis, ki, gesicht) {
    const r = basis.kopf.augenR, m = basis.kopf.augen[gesicht], teile = m.map(c => { const g = new THREE.SphereGeometry(r, 20, 14); const dir = g.attributes.position.array.slice(); g.translate(c[0], c[1], c[2] - .0004); g.setAttribute('aAuge', new THREE.BufferAttribute(dir, 3)); return g; });
    const n = teile[0].attributes.position.count, geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'aAuge']) { const a = new Float32Array(n * 6); teile.forEach((g, k) => a.set(g.attributes[name].array, k * n * 3)); geo.setAttribute(name, new THREE.BufferAttribute(a, 3)); }
    const idx = []; teile.forEach((g, k) => { for (const i of g.index.array) idx.push(i + k * n); }); geo.setIndex(idx);
    const ji = new Uint16Array(n * 8), jw = new Float32Array(n * 8); for (let i = 0; i < n * 2; i++) { ji[i * 4] = ki.map.kopf.i; jw[i * 4] = 1; }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(ji, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(jw, 4));
    return geo;
  }

  function netzMachen(geo, mat, ki, name) {
    const m = new THREE.SkinnedMesh(geo, mat); m.name = name; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
    m.bind(ki.skel, new THREE.Matrix4());
    if (geo.morphAttributes.position) m.morphTargetInfluences = [0];
    return m;
  }

  async function aufbauen() {
    const a = Object.assign({}, F.auswahl), nr = ++wartet, l = liste(a);
    const [basis, ...daten] = await Promise.all([lade(a.geschlecht + '_basis')].concat(l.map(x => lade(x.datei))));
    if (nr !== wartet) return F.objekt;
    l.forEach((x, i) => (x.d = daten[i]));
    if (!mats) mats = { haut: FIGUR_STOFF.haut(), kleid: FIGUR_STOFF.kleid(), auge: FIGUR_STOFF.auge(), netz: FIGUR_STOFF.netz() };
    let ki = F.ki;
    if (!ki || F.geschlecht !== a.geschlecht) {
      ki = skelett(basis); F.geschlecht = a.geschlecht;
      if (!F.objekt) { F.objekt = new THREE.Group(); F.objekt.name = 'FIGUR'; }
      if (F.ki) F.objekt.remove(F.ki.wurzel);
      F.ki = ki; F.objekt.add(ki.wurzel);
      if (typeof FIGUR_BEWEGEN !== 'undefined') FIGUR_BEWEGEN.neu(F);
    }
    F.basis = basis;
    for (const m of netze) { F.objekt.remove(m); m.geometry.dispose(); }
    netze = [];
    regeln(null, a, l, ki);
    const haut = l.filter(x => x.art === 'haut'), netz = l.filter(x => x.art === 'netz'), kleid = l.filter(x => x.art !== 'haut' && x.art !== 'netz');
    F.sohle = kleid.find(x => x.art === 'schuh').d.kopf.sohle;
    for (let s = 0; s < 3; s++) {
      const g = new THREE.Group(); g.userData.stufe = s;
      g.add(netzMachen(zusammen(haut, s, a.gesicht, basis, s === 0), mats.haut, ki, 'haut'));
      g.add(netzMachen(zusammen(kleid, s, a.gesicht, basis), mats.kleid, ki, 'kleid'));
      if (netz.length) g.add(netzMachen(zusammen(netz, s, a.gesicht, basis), mats.netz, ki, 'netz'));
      if (s === 0) { augen = netzMachen(augenNetz(basis, ki, a.gesicht), mats.auge, ki, 'augen'); augen.castShadow = false; g.add(augen); }
      let tri = 0; g.children.forEach(m => (tri += m.geometry.index.count / 3)); F.dreiecke[s] = tri;
      g.visible = s === F.stufe; netze.push(g); F.objekt.add(g);
      g.geometry = { dispose: () => g.children.forEach(c => c.geometry.dispose()) };
    }
    farben();
    return F.objekt;
  }
  function farben() {
    const a = F.auswahl, P = W.personen, lin = c => new THREE.Color(c).convertSRGBToLinear();
    const h = mats.haut.userData.uni;
    h.uHaut.value.copy(lin(P.haut[a.haut])); h.uLippe.value.copy(lin(P.lippe[a.haut])); h.uHaar.value.copy(lin(P.haarfarbe[a.haarfarbe][1]));
    h.uStoppel.value = a.geschlecht === 'm' ? [0.12, 1, 1, .6][a.bart] : 0;
    mats.kleid.userData.uni.uBand.value = F.basis.kopf.maske.becken;
    mats.kleid.userData.uni.uHaar.value.copy(lin(P.haarfarbe[a.haarfarbe][1]));
    mats.auge.userData.uni.uIris.value.copy(lin(P.iris[(a.gesicht + (a.haut === 2 ? 0 : 0)) % 3]));
    if (a.haut === 2) mats.auge.userData.uni.uIris.value.copy(lin(P.iris[0]));
  }

  F.bauen = auswahl => { F.auswahl = pruefe(auswahl); return aufbauen(); };
  // teil: {jacke:'loden'} oder 'jacke:loden' oder ein fertiger Satz 'satz:winter'
  F.anziehen = teil => {
    if (typeof teil === 'string') {
      const [p, w] = teil.split(':');
      teil = p === 'satz' ? Object.assign({}, W.saetze[w]) : { [p]: w === 'true' ? true : w === 'false' ? false : isNaN(+w) ? w : +w };
      delete teil.name;
    }
    F.auswahl = pruefe(Object.assign({}, F.auswahl, teil));
    return aufbauen();
  };
  F.werte = jahreszeit => {
    let j = W.jahreszeiten.indexOf(jahreszeit); if (j < 0) j = 1;
    const a = F.auswahl || START, summe = (art, hole) => Math.round(Object.entries(W.anteil[art]).reduce((s, [p, g]) => s + g * hole(W.teile[p][a[p]]), 0));
    return { tarn: summe('tarn', t => t.tarn[j]), leise: summe('leise', t => t.leise), jahreszeit: W.jahreszeiten[j] };
  };
  F.bewegung = name => (typeof FIGUR_BEWEGEN !== 'undefined' ? FIGUR_BEWEGEN.setze(name) : null);
  F.setzeStufe = s => { F.stufeFest = s; };
  F.kopfWeg = an => { if (F.ichSicht === !!an) return Promise.resolve(F.objekt); F.ichSicht = !!an; return F.auswahl ? aufbauen() : Promise.resolve(null); };
  F.update = (dt, kamera) => {
    if (!F.objekt || !netze.length) return;
    F.zeit += dt;
    if (typeof FIGUR_BEWEGEN !== 'undefined') FIGUR_BEWEGEN.update(dt);
    let s = F.stufeFest;
    if (s == null) { s = 0; if (kamera) { const d = kamera.position.distanceTo(F.objekt.getWorldPosition(new THREE.Vector3())) * Math.tan(kamera.fov * Math.PI / 360) / Math.tan(31 * Math.PI / 180); s = d > 30 ? 2 : d > 8 ? 1 : 0; } }
    F.stufe = s; netze.forEach((g, i) => (g.visible = i === s));
    // Blinzeln
    if (F.naechstes == null) F.naechstes = 2;
    F.naechstes -= dt; let b = 0;
    if (F.naechstes < .16) b = Math.sin(Math.max(0, F.naechstes) / .16 * Math.PI);
    if (F.naechstes <= 0) F.naechstes = 2.2 + Math.random() * 3.5;
    if (F.augenZu != null) b = F.augenZu;
    netze[0].children[0].morphTargetInfluences[0] = b;
    mats.haut.userData.uni.uKopfWeg.value = F.ichSicht ? F.basis.kopf.maske.hals - .02 : 99;
    if (augen) augen.visible = !F.ichSicht;
    mats.auge.userData.uni.uBlick.value.set(Math.sin(F.zeit * .37) * Math.sin(F.zeit * 1.3) * .06, Math.sin(F.zeit * .53) * .03);
  };
  F.netze = () => netze;
  F.START = START; F.lade = lade;
  return F;
})();
