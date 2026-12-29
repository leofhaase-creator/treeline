'use strict';
// Bewegungen: je Bild eine „Haltung“ (Becken, Wirbel, Füße, Hände, Finger) und zwei-Glieder-Rechnung für Arme und Beine.
// Figur-Raum: +z vorn, +x links, y oben. Standfüße bleiben in der Welt fest (kein Rutschen) und folgen dem Boden.
const FIGUR_BEWEGEN = (() => {
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), Qu = () => new THREE.Quaternion();
  const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), weich = t => t * t * (3 - 2 * t);
  const eu = (x, y, z) => Qu().setFromEuler(new THREE.Euler(x, y || 0, z || 0, 'YXZ'));
  const B = { name: 'stehen', boden: () => 0, griffe: null, gewehr: null, waffe: 'r308', lenker: null, sitzHoehe: .5, tempo: 0, hand: null, blick: null, halt: false };
  let F = null, M = null, ruhe = {}, zeit = 0, phase = 0, von = null, blend = 1, dauer = .45, fuss = null, altPos = null, altDreh = 0, handy = null, leiterH = 0;
  const NAMEN = ['bereit', 'stehen', 'gehen', 'laufen', 'schleichen', 'hocken', 'knien', 'sitzen', 'leiter', 'fahren', 'geschultert', 'anschlag', 'fernglas', 'handy'];
  const TEMPO = { gehen: 1.35, laufen: 3.7, schleichen: .55 };

  function neu(figur) {
    F = figur; M = F.ki.map; ruhe = {}; for (const n in M) ruhe[n] = M[n].ruhe.clone();
    fuss = null; start = letzteZiele = null; von = null; blend = 1; senk = 0; altPos = null; handy = null;
    fetch(F.pfad + 'griffe.json').then(r => r.json()).then(g => (B.griffe = g)).catch(e => console.error('griffe.json fehlt', e));
  }
  let start = null, letzteZiele = null;
  function setze(name, sofort) {
    if (!NAMEN.includes(name)) return B.name;
    if (name !== B.name) { von = letzte; blend = von && !sofort ? 0 : 1; dauer = /sitzen|knien|fahren|leiter/.test(name) || /sitzen|knien|fahren|leiter/.test(B.name) ? .7 : .42; B.name = name; fuss = null;
      // Füße gehen von dort los, wo sie gerade stehen
      start = !sofort && letzteZiele ? letzteZiele : null; if (sofort) letzteZiele = null; }
    return B.name;
  }

  // ---------- Haltung beschreiben ----------
  const NA = { L: { arm: 'L_arm_01', ell: 'L_elbow_02', wr: 'L_wrist_03', palm: 'L_palm_015' }, R: { arm: 'R_arm_024', ell: 'R_elbow_025', wr: 'R_wrist_026', palm: 'R_palm_039' } };
  const L = n => { if (!M[n]) throw new Error("Knochen fehlt: " + n); return M[n].ruhe; };
  const maass = () => {
    const o = L('L_oberschenkel'), u = L('L_unterschenkel'), f = L('L_fuss'), a = L('L_arm_01'), e = L('L_elbow_02'), w = L('L_wrist_03');
    return { bein1: o.distanceTo(u), bein2: u.distanceTo(f), arm1: a.distanceTo(e), arm2: e.distanceTo(w), knoechel: f.y, hueft: o.y, becken: L('becken').y, hx: Math.abs(o.x) };
  };
  // hängender Arm mit Pendel (pendel > 0 = nach vorn), beugung in Metern Höhe
  function hang(s, pendel, beugung, huefte, rumpf) {
    const m = maass(), v = s === 'L' ? 1 : -1, a = L(NA[s].arm).clone().sub(L('becken')).applyQuaternion(rumpf).add(huefte);
    const lang = (m.arm1 + m.arm2) * (.985 - beugung * .5);
    const w = V(a.x + v * (.055 - beugung * .02), a.y - lang * Math.cos(pendel) + beugung * .18, a.z + Math.sin(pendel) * lang + .025 + beugung * .2);
    return { p: w, finger: V(v * .03, -1 + beugung * 1.1, .12 + beugung), flaeche: V(-v, -.05, -.05), kruemm: [.25, .3 + beugung * 2, .34 + beugung * 2, .38 + beugung * 2, .42 + beugung * 2], pol: V(v * .5, -.2, -1) };
  }
  function grundHaltung() {
    const m = maass();
    return {
      huefte: V(0, m.becken - .006, 0), becken: eu(0, 0, 0), wirbel: V(0, 0, 0), kopf: V(0, 0, 0),
      fussL: { p: V(m.hx + .045, m.knoechel, .0), y: .12, x: 0, fest: true }, fussR: { p: V(-m.hx - .045, m.knoechel, .0), y: -.12, x: 0, fest: true },
      knieL: V(.12, 0, 1), knieR: V(-.12, 0, 1), handL: null, handR: null, gewehr: null, glas: null, boden: 1
    };
  }
  // Waffe: Lage (im Figur-Raum) → Handziele aus arms.json
  const AUGE_W = V(0, .075, .215); // Augpunkt im Raum der Waffe
  function griff(s, pos, q) {
    const g = B.griffe && B.griffe[B.waffe]; if (!g) return null;
    const t = g[s], um = a => V(a[0], a[1], a[2]).applyQuaternion(q).add(pos);
    const p = um(t.w), f = t.f.map(l => l.map(um));
    const n = f[1][0].clone().sub(p).cross(f[4][0].clone().sub(p)).normalize(); if (s === 'R') n.negate();
    return { p, finger: f[2][0].clone().sub(p), flaeche: n, kruemm: [.4, .9, .9, 1, 1], punkte: f, pol: V(s === 'L' ? .5 : -.8, -1, s === 'L' ? 0 : -.35) };
  }

  function haltung(name, ph, t) {
    const m = maass(), H = grundHaltung(), atem = Math.sin(t * 1.65), wieg = Math.sin(t * .42) * .5 + Math.sin(t * .23) * .5;
    const rumpfQ = () => H.becken.clone().multiply(eu(H.wirbel.x, H.wirbel.y, H.wirbel.z));
    const arme = (pl, pr, beu) => { const r = rumpfQ(); if (!H.handL) H.handL = hang('L', pl, beu || 0, H.huefte, r); if (!H.handR) H.handR = hang('R', pr, beu || 0, H.huefte, r); };
    const auge = () => { const k = F.basis.kopf.augen[F.auswahl.gesicht]; return V((k[0][0] + k[1][0]) / 2, k[0][1], k[0][2]); };
    // Punkt am Kopf in den Figur-Raum (Becken → Wirbel → Kopf)
    const kopfPunkt = p => {
      const w = H.wirbel, q1 = H.becken.clone(), a = L('wirbel1').clone().sub(L('becken')).applyQuaternion(q1).add(H.huefte);
      const q2 = q1.clone().multiply(eu(w.x * .34, w.y * .34, w.z * .34)), b = L('wirbel2').clone().sub(L('wirbel1')).applyQuaternion(q2).add(a);
      const q3 = q2.clone().multiply(eu(w.x * .33, w.y * .33, w.z * .33)), c = L('brust').clone().sub(L('wirbel2')).applyQuaternion(q3).add(b);
      const q4 = q3.clone().multiply(eu(w.x * .33, w.y * .33, w.z * .33)), d = L('hals').clone().sub(L('brust')).applyQuaternion(q4).add(c);
      const q5 = q4.clone().multiply(eu(H.kopf.x * .35, H.kopf.y * .35, H.kopf.z * .35)), e = L('kopf').clone().sub(L('hals')).applyQuaternion(q5).add(d);
      const q6 = q5.clone().multiply(eu(H.kopf.x * .65, H.kopf.y * .65, H.kopf.z * .65));
      return { p: p.clone().sub(L('kopf')).applyQuaternion(q6).add(e), q: q6 };
    };

    if (name === 'stehen' || name === 'geschultert' || name === 'fernglas' || name === 'handy' || name === 'anschlag' || name === 'bereit') {
      H.huefte.x = wieg * .028; H.huefte.y -= Math.abs(wieg) * .006 + .002;
      H.becken = eu(0, 0, -wieg * .025); H.wirbel.set(.012 + atem * .008, Math.sin(t * .31) * .025, wieg * .03);
      H.kopf.set(-.01 - atem * .006 + Math.sin(t * .27) * .03, Math.sin(t * .19) * .12, -wieg * .015);
      H.atem = atem;
    }
    if (name === 'gehen' || name === 'laufen' || name === 'schleichen') {
      const lauf = name === 'laufen', leise = name === 'schleichen';
      const w = ph * Math.PI * 2;
      H.huefte.y = m.becken - (leise ? .17 : lauf ? .09 : .055) + (lauf ? -Math.cos(w * 2) * .035 : Math.cos(w * 2) * (leise ? -.008 : -.018));
      H.huefte.x = Math.sin(w) * (lauf ? .012 : .022);
      H.becken = eu(leise ? .18 : lauf ? .1 : .02, Math.sin(w) * (lauf ? .1 : .07), -Math.sin(w) * .03);
      H.wirbel.set(leise ? .4 : lauf ? .16 : .03, -Math.sin(w) * (lauf ? .22 : .13), Math.sin(w) * .02);
      H.kopf.set(leise ? -.45 : lauf ? -.2 : -.03, Math.sin(w) * .04, 0);
      const schwung = Math.cos(w);
      if (lauf) {
        // angewinkelte Arme, Faust vor der Hüfte bis vor die Brust
        const r = H.becken.clone();
        for (const s of ['L', 'R']) { const v = s === 'L' ? 1 : -1, k = -v * schwung, a = L(NA[s].arm).clone().sub(L('becken')).applyQuaternion(r).add(H.huefte);
          H['hand' + s] = { p: V(a.x + v * .02 - v * Math.max(0, k) * .07, a.y - .34 + Math.max(0, k) * .13 - Math.max(0, -k) * .02, a.z + .09 + k * .22), finger: V(-v * .18, .15 + .45 * k, .9), flaeche: V(-v, 0, -.05), kruemm: [.5, 1.1, 1.15, 1.2, 1.25], pol: V(v * .55, -.35, -1) }; }
      }
      else if (leise) { arme(.25 - schwung * .12, .25 + schwung * .12, .3); }
      else arme(-.36 * schwung + .02, .36 * schwung + .02, .04);
    }
    if (name === 'hocken') {
      H.huefte.set(wieg * .008, m.knoechel + .36, -.14); H.becken = eu(.32, 0, 0); H.wirbel.set(.34 + atem * .01, 0, 0); H.kopf.set(-.5, Math.sin(t * .2) * .2, 0);
      H.fussL.p.set(m.hx + .08, m.knoechel, .1); H.fussR.p.set(-m.hx - .08, m.knoechel, -.05); H.fussL.y = .28; H.fussR.y = -.28; H.knieL.set(.45, 0, 1); H.knieR.set(-.45, 0, 1);
      H.handL = { p: V(.16, m.knoechel + .5, .34), finger: V(-.35, -.55, .75), flaeche: V(-.2, -.8, -.4), kruemm: [.2, .4, .45, .5, .55], pol: V(1, -.3, -.2) };
      H.handR = { p: V(-.16, m.knoechel + .48, .32), finger: V(.35, -.55, .75), flaeche: V(.2, -.8, -.4), kruemm: [.2, .4, .45, .5, .55], pol: V(-1, -.3, -.2) };
    }
    if (name === 'knien') {
      H.huefte.set(0, m.knoechel + m.bein1 - .04, -.02); H.becken = eu(.04, -.12, 0); H.wirbel.set(.1 + atem * .01, .08, 0); H.kopf.set(-.08, Math.sin(t * .2) * .18, 0);
      H.fussL.p.set(m.hx + .07, m.knoechel, .34); H.fussL.y = .1; H.knieL.set(.15, .2, 1);
      // rechtes Knie am Boden, Unterschenkel nach hinten, Zehen aufgestellt
      H.fussR = { p: V(-m.hx - .04, m.knoechel + .128, -.43), y: 0, x: 1.15, fest: true, spitze: true }; H.knieR.set(0, -1, .5);
      H.handL = { p: V(.13, H.huefte.y + .03, .33), finger: V(-.3, -.45, .85), flaeche: V(-.1, -1, -.3), kruemm: [.2, .3, .35, .4, .45], pol: V(1, -.2, -.5) };
      arme(0, .05, .05);
    }
    if (name === 'sitzen') {
      const sh = B.sitzHoehe;
      H.huefte.set(0, sh + .1, -.06); H.becken = eu(-.08, 0, 0); H.wirbel.set(.1 + atem * .01, 0, 0); H.kopf.set(-.03, Math.sin(t * .23) * .25, 0);
      for (const s of ['L', 'R']) { const v = s === 'L' ? 1 : -1, f = H['fuss' + s]; f.p.set(v * (m.hx + .09), m.knoechel, .4); f.y = v * .16; H['knie' + s].set(v * .2, 1, .6); H['hand' + s] = { p: V(v * .13, sh + .2, .26), finger: V(-v * .25, -.25, .93), flaeche: V(0, -1, -.1), kruemm: [.15, .22, .26, .3, .34], pol: V(v, -.4, -.6) }; }
      H.boden = 1;
    }
    if (name === 'fahren') {
      const lk = B.lenker || { sitz: .82, L: V(.325, 1.11, .2), R: V(-.325, 1.11, .2), fussL: V(.39, .4, .06), fussR: V(-.39, .4, .06) };
      H.huefte.set(0, lk.sitz + .11, -.14); H.becken = eu(.14, 0, 0); H.wirbel.set(.25 + atem * .008, 0, 0); H.kopf.set(-.34, Math.sin(t * .31) * .15, 0);
      for (const s of ['L', 'R']) { const v = s === 'L' ? 1 : -1, g = lk[s]; H['fuss' + s] = { p: lk['fuss' + s].clone(), y: v * .15, x: 0, fest: false }; H['knie' + s].set(v * (lk.knie ?? .5), .3, 1);
        H['hand' + s] = { p: g.clone().add(V(v * .012, .035, -.07)), finger: V(-v * .28, -.2, .94), flaeche: V(0, -1, -.15), kruemm: [.7, 1.25, 1.3, 1.35, 1.4], pol: V(v * (lk.ellbogen ?? .8), -.6, -.4) }; }
      H.boden = 0;
    }
    if (name === 'leiter') {
      // Sprossen alle 28 cm; diagonal: linke Hand mit rechtem Fuß
      const S = .28, z = .34, stufe = (versatz) => { const x = leiterH / (2 * S) + versatz, n = Math.floor(x), f = x - n, t2 = klemm((f - .62) / .38, 0, 1); return { h: (n + weich(t2)) * 2 * S - leiterH, weg: Math.sin(t2 * Math.PI) }; };
      H.huefte.set(Math.sin(leiterH / S * Math.PI) * .045, m.becken - .06, .06); H.becken = eu(.08, Math.sin(leiterH / S * Math.PI) * .08, 0); H.wirbel.set(.1, -Math.sin(leiterH / S * Math.PI) * .06, 0); H.kopf.set(-.32, 0, 0);
      for (const s of ['L', 'R']) {
        const v = s === 'L' ? 1 : -1, a = stufe(s === 'L' ? .5 : 0), b = stufe(s === 'L' ? 0 : .5);
        H['fuss' + s] = { p: V(v * .13, m.knoechel + .1 + b.h, z - .13 - b.weg * .09), y: v * .08, x: 0, fest: false };
        H['knie' + s].set(v * .55, 0, 1);
        H['hand' + s] = { p: V(v * .19, L(NA[s].arm).y - .06 + a.h, z - .075 - a.weg * .07), finger: V(-v * .12, .85, .5), flaeche: V(0, -.45, .9), kruemm: a.weg > .2 ? [.3, .5, .55, .6, .65] : [.75, 1.3, 1.35, 1.4, 1.45], pol: V(v, -.7, -.5) };
      }
      H.boden = 0;
    }
    if (name === 'geschultert') {
      const q = eu(-1.5, 0, 0).premultiply(eu(0, 0, .12));
      H.gewehr = { p: V(-.14, L('brust').y + .02, -.215), q, an: 'brust' };
      arme(0, 0, 0);
      H.handR = { p: V(-.19, L('brust').y + .01, .13), finger: V(.45, .75, -.1), flaeche: V(.3, -.2, -.95), kruemm: [.7, 1.2, 1.25, 1.3, 1.35], pol: V(-.6, -1, -.2) };
    }
    if (name === 'anschlag') {
      H.huefte.y -= .035; H.becken = eu(.05, -.42, 0); H.wirbel.set(.14 + atem * .006, -.2, 0);
      H.fussL.p.set(m.hx + .05, m.knoechel, .2); H.fussL.y = -.1; H.fussR.p.set(-m.hx - .07, m.knoechel, -.14); H.fussR.y = -.8; H.knieR.set(-.7, 0, 1);
      H.kopf.set(.2, .5, .2);
      const am = auge(); am.x = -Math.abs(am.x - (-.0303)) - .0303;
      const a = kopfPunkt(V(-.031, am.y, am.z + .004));
      const q = eu(0, Math.PI, 0).multiply(eu(atem * .002, 0, 0));
      const pos = a.p.clone().sub(AUGE_W.clone().add(V(0, 0, -.02)).applyQuaternion(q));
      H.gewehr = { p: pos, q };
      H.handL = griff('L', pos, q); H.handR = griff('R', pos, q);
      arme(0, 0, 0);
    }
    if (name === 'bereit') {
      // Gewehr locker vor dem Körper, Mündung links unten
      const q = eu(0, Math.PI, 0).multiply(eu(-.28, .5, 0)).multiply(eu(0, 0, .15));
      const pos = V(-.06, L('brust').y - .03 + atem * .004, .27);
      H.gewehr = { p: pos, q }; H.handL = griff('L', pos, q); H.handR = griff('R', pos, q);
      arme(0, 0, 0);
    }
    if (name === 'fernglas') {
      H.kopf.set(-.02 + Math.sin(t * .4) * .015, Math.sin(t * .2) * .2, 0); H.wirbel.y = Math.sin(t * .2) * .1;
      const am = auge(), a = kopfPunkt(V(0, am.y - .004, am.z + .098));
      const q = a.q.clone().multiply(eu(-Math.PI / 2, 0, 0));
      H.glas = { p: a.p, q };
      for (const s of ['L', 'R']) { const v = s === 'L' ? 1 : -1; H['hand' + s] = { p: V(v * .098, -.052, -.012).applyQuaternion(a.q).add(a.p), finger: V(-v * .42, .86, .22).applyQuaternion(a.q), flaeche: V(-v, -.1, .12).applyQuaternion(a.q), kruemm: [.35, .55, .65, .75, .85], pol: V(v * .75, -1, .1) }; }
    }
    if (name === 'handy') {
      H.kopf.set(.22, -.04, 0);
      const k = kopfPunkt(auge());
      H.handR = { p: V(-.1, k.p.y - .3, k.p.z + .25), finger: V(.45, .75, .3), flaeche: V(.45, .15, -.9), kruemm: [.1, .2, .28, .34, .4], pol: V(-.8, -1, -.2) };
      arme(0, 0, 0);
    }
    arme(0, .0, 0);
    return H;
  }

  // ---------- Mischen zweier Haltungen ----------
  function misch(a, b, t) {
    if (a == null) return b; if (b == null) return a;
    if (typeof a === 'number') return a + (b - a) * t;
    if (a.isVector3) return a.clone().lerp(b, t);
    if (a.isQuaternion) return a.clone().slerp(b, t);
    if (Array.isArray(a)) return a.map((x, i) => misch(x, b[i], t));
    if (typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = misch(a[k], b[k], t); if (!a.punkte || !b.punkte) o.punkte = t > .55 ? b.punkte : t < .45 ? a.punkte : undefined; if (!a.flaeche || !b.flaeche) o.flaeche = t > .5 ? b.flaeche : a.flaeche; if (!a.kruemm || !b.kruemm) o.kruemm = t > .5 ? b.kruemm : a.kruemm; return o; }
    return t > .5 ? b : a;
  }

  // ---------- Knochen stellen ----------
  const rahmen = (d, n) => { const x = d.clone().normalize(), z = x.clone().cross(n).normalize(), y = z.clone().cross(x); return Qu().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const vonNach = (r, rn, z, zn) => rahmen(z, zn).multiply(rahmen(r, rn).invert());
  const welt = {}; // je Knochen: Drehung und Ort im Figur-Raum
  function stelle(name, q) { // q = gewünschte Drehung im Figur-Raum
    const k = M[name], e = k.eltern ? welt[k.eltern] : { q: Qu(), p: V() };
    const p = k.eltern ? ruhe[name].clone().sub(ruhe[k.eltern]).applyQuaternion(e.q).add(e.p) : ruhe[name].clone();
    k.bone.quaternion.copy(e.q.clone().invert().multiply(q));
    welt[name] = { q: q.clone(), p };
  }
  const folge = (name, lokal) => stelle(name, welt[M[name].eltern].q.clone().multiply(lokal || Qu()));
  const kind = name => ruhe[name].clone().sub(ruhe[M[name].eltern]).applyQuaternion(welt[M[name].eltern].q).add(welt[M[name].eltern].p);

  // zwei Glieder: oben (Schulter/Hüfte) → Mitte → Ende beim Ziel, Gelenk zeigt Richtung pol
  function zweiGlieder(oben, mitte, ende, ziel, pol, ruheNormale) {
    const A = kind(oben), a = ruhe[mitte].distanceTo(ruhe[oben]), b = ruhe[ende].distanceTo(ruhe[mitte]);
    const d = ziel.clone().sub(A); let l = klemm(d.length(), Math.abs(a - b) + .02, (a + b) * .9995); d.normalize();
    const w = Math.acos(klemm((a * a + l * l - b * b) / (2 * a * l), -1, 1));
    const seit = pol.clone().sub(d.clone().multiplyScalar(pol.dot(d))).normalize();
    const E = A.clone().add(d.clone().multiplyScalar(Math.cos(w) * a)).add(seit.multiplyScalar(Math.sin(w) * a));
    const Z = A.clone().add(d.multiplyScalar(l));
    const r1 = ruhe[mitte].clone().sub(ruhe[oben]), r2 = ruhe[ende].clone().sub(ruhe[mitte]);
    let n = E.clone().sub(A).cross(Z.clone().sub(E)); if (n.lengthSq() < 1e-8) n = ruheNormale.clone(); n.normalize();
    stelle(oben, vonNach(r1, ruheNormale, E.clone().sub(A), n));
    stelle(mitte, vonNach(r2, ruheNormale, Z.clone().sub(E), n));
    return Z;
  }
  const handRuhe = s => {
    const w = ruhe[NA[s].wr], mi = M[K.f[s][2][0]].ruhe, ze = M[K.f[s][1][0]].ruhe, kl = M[K.f[s][4][0]].ruhe;
    const d = mi.clone().sub(w), n = ze.clone().sub(w).cross(kl.clone().sub(w)).normalize(); if (n.y > 0) n.negate();
    return { d, n };
  };
  const K = { f: { L: [['L_thumb1_04', 'L_thumb2_05', 'L_thumb3_00'], ['L_point1_07', 'L_point2_08', 'L_point3_09'], ['L_middle1_011', 'L_middle2_012', 'L_middle3_013'], ['L_ring1_016', 'L_ring2_017', 'L_ring3_018'], ['L_pink1_020', 'L_pink2_021', 'L_pink3_022']], R: [['R_thumb1_027', 'R_thumb2_028', 'R_thumb3_029'], ['R_point1_031', 'R_point2_032', 'R_point3_033'], ['R_middle1_035', 'R_middle2_036', 'R_middle3_037'], ['R_ring1_040', 'R_ring2_041', 'R_ring3_042'], ['R_pink1_044', 'R_pink2_045', 'R_pink3_046']] } };

  function arm(s, h) {
    const wr = NA[s].wr, ell = NA[s].ell, ob = NA[s].arm, v = s === 'L' ? 1 : -1;
    // Schulter hebt sich etwas mit dem Arm
    const A0 = kind(s + '_schulter'), hoch = klemm((h.p.y - (A0.y - .25)) * .5, 0, .28);
    folge(s + '_schulter', eu(0, -v * klemm((h.p.z - A0.z - .15) * .5, -.1, .22), v * hoch));
    const rn = ruhe[ell].clone().sub(ruhe[ob]).cross(ruhe[wr].clone().sub(ruhe[ell])).normalize();
    // Ellbogen: Normale aus Ruhelage (Arm ist leicht gebeugt)
    zweiGlieder(ob, ell, wr, h.p, h.pol.clone().applyQuaternion(welt.brust.q), rn);
    const hr = handRuhe(s);
    let fd = h.finger.clone().normalize(), fn;
    fn = h.flaeche.clone();
    fn.sub(fd.clone().multiplyScalar(fn.dot(fd))).normalize();
    // Vorzeichen der Ruhe-Normalen je Hand gleich behandeln
    let qh = vonNach(hr.d, hr.n, fd, fn);
    // Drehung des Unterarms halb auf den Dreh-Knochen
    const fore = welt[ell].q, rel = fore.clone().invert().multiply(qh), achse = ruhe[wr].clone().sub(ruhe[ell]).normalize();
    const pr = achse.clone().multiplyScalar(V(rel.x, rel.y, rel.z).dot(achse)); const twist = new THREE.Quaternion(pr.x, pr.y, pr.z, rel.w).normalize();
    stelle(s + '_dreh', fore.clone().multiply(Qu().slerp(twist, .55)));
    stelle(wr, qh);
    folge(NA[s].palm);
    K.f[s].forEach((finger, i) => {
      finger.forEach((n, j) => {
        if (h.punkte) {
          const P = h.punkte[i], ziel = P[j + 1].clone().sub(j === 0 ? kind(n) : P[j]);
          const par = welt[M[n].eltern].q, r = M[n].ende.clone().sub(M[n].ruhe).normalize(), jetzt = r.clone().applyQuaternion(par);
          stelle(n, Qu().setFromUnitVectors(jetzt, ziel.normalize()).multiply(par));
        } else {
          const r = M[n].ende.clone().sub(M[n].ruhe).normalize(), achseF = r.clone().cross(hr.n).normalize();
          const w = h.kruemm[i] * (i === 0 ? [.25, .5, .6][j] : [.7, 1, .65][j]);
          folge(n, Qu().setFromAxisAngle(achseF, w));
        }
      });
    });
  }

  // ---------- Füße: in der Welt festhalten ----------
  const zurWelt = p => p.clone().applyQuaternion(F.objekt.quaternion).add(F.objekt.position);
  const vonWelt = p => p.clone().sub(F.objekt.position).applyQuaternion(F.objekt.quaternion.clone().invert());
  const bodenFigur = p => { const w = zurWelt(V(p.x, 0, p.z)); return B.boden(w.x, w.z) - F.objekt.position.y; };

  function beine(H, Z, dt) {
    const m = maass(), geht = TEMPO[B.name] !== undefined;
    if (!fuss) fuss = { L: null, R: null };
    const ziele = {};
    for (const s of ['L', 'R']) {
      const f = Z['fuss' + s];
      let p = f.p.clone(), steht = !!f.fest && H.boden > .5, hebt = 0, roll = f.x || 0, gier = f.y || 0;
      if (geht) {
        const lauf = B.name === 'laufen', leise = B.name === 'schleichen';
        const duty = lauf ? .38 : leise ? .68 : .62, schritt = lauf ? 2.05 : leise ? .8 : 1.22;
        const ph = (phase + (s === 'L' ? 0 : .5)) % 1;
        const vorn = schritt * duty / 2, mitte = lauf ? -.04 : 0;
        const vx = (s === 'L' ? 1 : -1) * (lauf ? .075 : .095);
        if (ph < duty) {
          // Standfuß: beim Aufsetzen Weltpunkt merken und halten
          const soll = V(vx, 0, mitte + vorn - ph * schritt);
          const alt = fuss[s];
          if (!alt || !alt.steht) fuss[s] = { steht: true, w: zurWelt(soll), q: F.objekt.quaternion.clone() };
          let lok = vonWelt(fuss[s].w);
          if (lok.distanceTo(V(soll.x, lok.y, soll.z)) > .45) { fuss[s].w = zurWelt(soll); lok = soll.clone(); }
          const u = ph / duty;
          roll = u < .12 ? -.22 * (1 - u / .12) : u > .72 ? (u - .72) / .28 * (lauf ? .7 : .5) : 0;
          p.set(lok.x, m.knoechel, lok.z); steht = true;
          fuss[s].ab = V(p.x, 0, p.z); fuss[s].rollAb = roll;
          hebt = u > .72 ? (u - .72) / .28 * (lauf ? .09 : .05) : 0;
        } else {
          const u = (ph - duty) / (1 - duty);
          const von2 = fuss[s] && fuss[s].w ? vonWelt(fuss[s].w) : V(vx, 0, mitte - vorn);
          if (fuss[s]) fuss[s].steht = false;
          const nach = V(vx, 0, mitte + vorn), e = weich(u);
          p.set(von2.x + (nach.x - von2.x) * e, m.knoechel, von2.z + (nach.z - von2.z) * e);
          hebt = Math.sin(u * Math.PI) * (lauf ? .22 : leise ? .14 : .085) + (lauf ? .09 : .05) * (1 - u) * (1 - u);
          roll = (1 - u) * (1 - u) * (lauf ? 1.0 : .55) - u * u * .22; steht = false;
        }
        gier = (s === 'L' ? .07 : -.07);
      }
      const bo = H.boden > .5 ? bodenFigur(p) : 0;
      p.y += bo + hebt + Math.max(0, roll) * .06 * (f.spitze ? 0 : 1) + (F.sohle || 0) * (H.boden > .5 ? 1 : 0);
      if (blend < 1 && start && start[s]) {
        const w = weich(Math.max(0, Math.min(1, (blend - (s === 'L' ? 0 : .35)) / .65))), a = vonWelt(start[s].w), weit = Math.hypot(p.x - a.x, p.z - a.z);
        p = a.lerp(p, w); roll = start[s].roll + (roll - start[s].roll) * w; gier = start[s].gier + (gier - start[s].gier) * w;
        if (weit > .05) { p.y += Math.sin(Math.PI * w) * Math.min(.05, weit * .2); steht = w <= 0 || w >= 1 ? steht : false; }
      }
      ziele[s] = { p, roll, gier, steht, f };
    }
    letzteZiele = {}; for (const s of ['L', 'R']) letzteZiele[s] = { w: zurWelt(ziele[s].p), roll: ziele[s].roll, gier: ziele[s].gier };
    return ziele;
  }
  function bodenNeigung(p) {
    const e = .09, h = (x, z) => bodenFigur(V(x, 0, z));
    const n = V(-(h(p.x + e, p.z) - h(p.x - e, p.z)) / (2 * e), 1, -(h(p.x, p.z + e) - h(p.x, p.z - e)) / (2 * e)).normalize();
    return Qu().setFromUnitVectors(V(0, 1, 0), n);
  }

  // Gurt vom vorderen Riemenbügel über die rechte Schulter in die Faust und unter dem Arm zum Schaft
  let gurt = null;
  function schultergurt(an) {
    if (!an) { if (gurt) gurt.visible = false; return; }
    const g = B.gewehr, am = (x, y, z) => V(x, y, z).applyQuaternion(g.quaternion).add(g.position);
    const br = welt.brust, rumpf = (x, y, z) => V(x, y, z).sub(ruhe.brust).applyQuaternion(br.q).add(br.p);
    const s = ruhe.R_arm_024, faust = welt.R_wrist_026.p.clone().add(V(.04, .045, -.03));
    const punkte = [am(0, -.07, .3), rumpf(s.x + .07, s.y + .085, s.z - .08), rumpf(s.x + .075, s.y + .1, s.z + .01), rumpf(s.x + .07, s.y + .03, s.z + .14), faust, rumpf(s.x - .02, s.y - .26, s.z + .1), rumpf(s.x - .03, s.y - .3, s.z - .1), am(0, -.005, -.36)];
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte), 40, .007, 6);
    if (!gurt) { gurt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a1a0c, roughness: .7 })); gurt.name = 'gurt'; gurt.frustumCulled = false; gurt.castShadow = true; }
    else { gurt.geometry.dispose(); gurt.geometry = geo; }
    if (gurt.parent !== F.objekt) F.objekt.add(gurt);
    gurt.visible = true;
  }

  let senk = 0, leihglas = null;
  // ---------- ein Bild ----------
  let letzte = null;
  function update(dt) {
    if (!F || !F.ki) return;
    dt = Math.min(dt, .1);
    if (!B.halt) zeit += dt;
    const geht = TEMPO[B.name] !== undefined;
    // zurückgelegter Weg treibt den Schritt an
    const pos = F.objekt.position;
    let weg = altPos ? Math.hypot(pos.x - altPos.x, pos.z - altPos.z) : 0; if (weg > 1) weg = 0;
    altPos = (altPos || V()).copy(pos);
    B.tempo = dt > 0 ? weg / dt : 0;
    if (geht && !B.halt) { const schritt = B.name === 'laufen' ? 2.05 : B.name === 'schleichen' ? .8 : 1.22; phase = (phase + weg / schritt) % 1; }
    if (B.name === 'leiter' && !B.halt) leiterH += dt * (B.leiterTempo == null ? .34 : B.leiterTempo);
    let H = haltung(B.name, phase, zeit);
    const ziel = H;
    if (blend < 1) {
      blend = Math.min(1, blend + dt / dauer);
      const w = weich(blend), vonG = von && von.gewehr, nachG = ziel.gewehr;
      H = misch(von, ziel, w);
      // Gewehr hängt während des Übergangs an der rechten Hand, statt frei in der Luft zu stehen
      if (!vonG !== !nachG && von && H.handR) {
        const g = nachG || vonG, hr = (nachG ? ziel : von).handR, teil = nachG ? w : 1 - w;
        const q = g.q.clone().premultiply(eu(.95, 0, 0)).slerp(g.q, teil);
        const rel = g.p.clone().sub(hr.p).applyQuaternion(g.q.clone().invert());
        H.gewehr = blend >= 1 && !nachG ? null : { p: H.handR.p.clone().add(rel.applyQuaternion(q)), q };
      }
    }
    const fz = beine(H, ziel, dt);
    // Becken senken, wenn ein Bein nicht lang genug ist (Hang, weiter Schritt)
    const m = maass();
    let huefte = H.huefte.clone();
    if (H.boden > .5) {
      const b0 = Math.min(fz.L.p.y, fz.R.p.y) - m.knoechel - (F.sohle || 0);
      huefte.y += b0 + (F.sohle || 0);
      const soll = huefte.y;
      for (const s of ['L', 'R']) {
        const d = fz[s].p, hx = huefte.x + (s === 'L' ? m.hx : -m.hx), ab = Math.hypot(d.x - hx, d.z - huefte.z), lang = (m.bein1 + m.bein2) * .998;
        const max = d.y + Math.sqrt(Math.max(.01, lang * lang - ab * ab)) + (m.becken - m.hueft);
        if (huefte.y > max) huefte.y = Math.max(max, soll - .14);
      }
      // Absenken höchstens 0,5 m/s, Aufrichten 0,35 m/s; im Stillstand sofort
      const tiefer = soll - huefte.y;
      if (geht || blend < 1) senk = tiefer > senk ? Math.min(tiefer, senk + .5 * dt) : Math.max(tiefer, senk - .35 * dt); else senk += (tiefer - senk) * Math.min(1, dt * 8);
      huefte.y = soll - senk;
    } else huefte.y += F.sohle || 0;
    // Rumpf
    for (const n in welt) delete welt[n];
    const bk = M.becken; bk.bone.position.copy(huefte); bk.bone.quaternion.copy(H.becken); welt.becken = { q: H.becken.clone(), p: huefte.clone() };
    const w = H.wirbel, a = H.atem || 0;
    folge('wirbel1', eu(w.x * .34, w.y * .34, w.z * .34)); folge('wirbel2', eu(w.x * .33 - a * .006, w.y * .33, w.z * .33)); folge('brust', eu(w.x * .33 - a * .01, w.y * .33, w.z * .33));
    M.brust.bone.scale.set(1 + a * .006, 1, 1 + a * .012);
    folge('hals', eu(H.kopf.x * .35, H.kopf.y * .35, H.kopf.z * .35)); folge('kopf', eu(H.kopf.x * .65 + a * .006, H.kopf.y * .65, H.kopf.z * .65));
    // Fernglas: am Gurt (mit dem Brustkorb) oder an den Augen
    {
      const g = M.fernglas, e = welt.brust, ruhePos = ruhe.fernglas.clone().sub(ruhe.brust).applyQuaternion(e.q).add(e.p);
      const p = H.glas && H.glas.p ? H.glas.p : ruhePos, q = H.glas && H.glas.q ? H.glas.q : e.q;
      const k = B.name === 'fernglas' ? weich(blend) : von && von.glas && blend < 1 ? 1 - weich(blend) : 0;
      const zp = ruhePos.clone().lerp(p, k), zq = e.q.clone().slerp(q, k);
      g.bone.position.copy(zp.sub(e.p).applyQuaternion(e.q.clone().invert())); g.bone.quaternion.copy(e.q.clone().invert().multiply(zq));
    }
    // ohne Fernglas am Gurt wird für diese Haltung eines aus der Tasche geholt
    if (B.name === 'fernglas' && !F.auswahl.fernglas && H.glas && H.glas.p) {
      if (!leihglas) { leihglas = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x1c2a1c, roughness: .6 }); for (const x of [-.033, .033]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.022, .028, .13, 14), m); r.position.x = x; leihglas.add(r); } leihglas.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .035, .02), m)); }
      if (leihglas.parent !== F.objekt) F.objekt.add(leihglas);
      leihglas.position.copy(H.glas.p); leihglas.quaternion.copy(H.glas.q); leihglas.visible = blend > .4;
    } else if (leihglas) leihglas.visible = false;
    const mit = geht ? huefte.y - H.huefte.y - (F.sohle || 0) - (fz.L.p.y + fz.R.p.y) * 0 : 0;
    for (const s of ['L', 'R']) { const h = H['hand' + s]; arm(s, mit ? Object.assign({}, h, { p: h.p.clone().add(V(0, Math.max(-.14, Math.min(.05, mit)), 0)) }) : h); }
    for (const s of ['L', 'R']) {
      const z = fz[s], ob = s + '_oberschenkel', un = s + '_unterschenkel', fu = s + '_fuss';
      const pol = H['knie' + s].clone().applyQuaternion(eu(0, z.gier * .5, 0));
      zweiGlieder(ob, un, fu, z.p, pol, V(1, 0, 0));
      let q = eu(z.roll, z.gier, 0);
      if (z.steht && H.boden > .5) q = bodenNeigung(z.p).multiply(q);
      stelle(fu, q);
      folge(s + '_zehen', eu(z.roll > 0 && z.steht ? -z.roll * .85 : 0, 0, 0));
    }
    // Gewehr und Handy
    if (B.gewehr) {
      const g = H.gewehr && H.gewehr.p;
      B.gewehr.visible = !!g && (blend > .3 || !!(von && von.gewehr));
      if (g) {
        let p = H.gewehr.p, q = H.gewehr.q;
        if (B.name === 'geschultert') { const e = welt.brust; p = p.clone().sub(ruhe.brust).applyQuaternion(e.q).add(e.p); q = e.q.clone().multiply(q); }
        B.gewehr.position.copy(p); B.gewehr.quaternion.copy(q);
        const riemen = B.gewehr.getObjectByName('riemen'); if (riemen) riemen.visible = false;
        schultergurt(B.name === 'geschultert' && blend >= 1);
      }
    }
    if (!B.gewehr || !(H.gewehr && H.gewehr.p)) schultergurt(false);
    if (B.name === 'handy') {
      if (!handy) { handy = new THREE.Mesh(new THREE.BoxGeometry(.074, .152, .009), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .25, metalness: .4 })); const sch = new THREE.Mesh(new THREE.PlaneGeometry(.066, .14), new THREE.MeshBasicMaterial({ color: 0x5b7f8f })); sch.position.z = -.0047; sch.rotation.y = Math.PI; handy.add(sch); handy.name = 'handy'; }
      if (handy.parent !== F.objekt) F.objekt.add(handy);
      const h = welt.R_wrist_026, hr = handRuhe('R');
      handy.position.copy(h.p).add(hr.d.clone().multiplyScalar(.95).add(hr.n.clone().multiplyScalar(.034)).applyQuaternion(h.q));
      handy.quaternion.copy(rahmen(V(0, 1, 0), V(0, 0, 1)).identity());
      const oben = V(.12, 1, .1).normalize(), zur = vonAugen(handy.position);
      const z2 = zur.clone().negate(), x2 = oben.clone().cross(z2).normalize();
      handy.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, z2.clone().cross(x2), z2));
      handy.visible = blend > .5;
    } else if (handy) handy.visible = false;
    letzte = H; B.welt = welt;
    F.objekt.updateMatrixWorld(true);
  }
  function vonAugen(p) { const k = welt.kopf, a = F.basis.kopf.augen[F.auswahl.gesicht][0]; return V(0, a[1], a[2]).sub(ruhe.kopf).applyQuaternion(k.q).add(k.p).sub(p).normalize(); }

  return Object.assign(B, { neu, setze, update, NAMEN, TEMPO, welt: {}, phaseSetzen: p => (phase = p), blendFertig: () => blend >= 1, leiter: () => leiterH });
})();
