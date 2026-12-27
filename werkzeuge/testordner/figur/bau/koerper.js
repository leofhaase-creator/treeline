'use strict';
// Körper Mann/Frau: Netz in Metern, Skelett mit den Armnamen aus models/arms.json, Gewichte, Gesichter, Lidschlag, Masken.
const L = require('./lese.js'), M = require('./mathe.js');
const { V: BASIS, G } = L.netz();
const NB = 13380; // Körperfläche (Eckpunkte 0 … 13379)

// ---------- Skelett: MakeHuman-Knochen → unsere Knochen ----------
const BONES = [], ELTERN = {}, KOPF = {};
function kn(name, eltern, gelenk) { BONES.push(name); ELTERN[name] = eltern; KOPF[name] = gelenk; }
const karte = {};
const nimm = (ziel, ...q) => q.forEach(n => (karte[n] = ziel));
kn('becken', null, 'spine05'); kn('wirbel1', 'becken', 'spine04'); kn('wirbel2', 'wirbel1', 'spine03');
kn('brust', 'wirbel2', 'spine02'); kn('hals', 'brust', 'neck01'); kn('kopf', 'hals', 'head');
nimm('becken', 'root', 'pelvis.L', 'pelvis.R'); nimm('wirbel1', 'spine05', 'spine04'); nimm('wirbel2', 'spine03');
nimm('brust', 'spine02', 'spine01', 'breast.L', 'breast.R'); nimm('hals', 'neck01', 'neck02', 'neck03'); nimm('kopf', 'head', 'jaw');
const HAND = {
  L: { arm: 'L_arm_01', ell: 'L_elbow_02', dreh: 'L_dreh', wrist: 'L_wrist_03', palm: 'L_palm_015',
    f: [['L_thumb1_04', 'L_thumb2_05', 'L_thumb3_00'], ['L_point1_07', 'L_point2_08', 'L_point3_09'], ['L_middle1_011', 'L_middle2_012', 'L_middle3_013'], ['L_ring1_016', 'L_ring2_017', 'L_ring3_018'], ['L_pink1_020', 'L_pink2_021', 'L_pink3_022']] },
  R: { arm: 'R_arm_024', ell: 'R_elbow_025', dreh: 'R_dreh', wrist: 'R_wrist_026', palm: 'R_palm_039',
    f: [['R_thumb1_027', 'R_thumb2_028', 'R_thumb3_029'], ['R_point1_031', 'R_point2_032', 'R_point3_033'], ['R_middle1_035', 'R_middle2_036', 'R_middle3_037'], ['R_ring1_040', 'R_ring2_041', 'R_ring3_042'], ['R_pink1_044', 'R_pink2_045', 'R_pink3_046']] }
};
for (const s of ['L', 'R']) {
  const h = HAND[s];
  kn(s + '_schulter', 'brust', 'clavicle.' + s); kn(h.arm, s + '_schulter', 'upperarm01.' + s);
  kn(h.ell, h.arm, 'lowerarm01.' + s); kn(h.dreh, h.ell, 'lowerarm02.' + s); kn(h.wrist, h.ell, 'wrist.' + s);
  kn(h.palm, h.wrist, 'metacarpal3.' + s);
  nimm(s + '_schulter', 'clavicle.' + s, 'shoulder01.' + s); nimm(h.arm, 'upperarm01.' + s, 'upperarm02.' + s);
  nimm(h.ell, 'lowerarm01.' + s); nimm(h.dreh, 'lowerarm02.' + s); nimm(h.wrist, 'wrist.' + s, 'metacarpal1.' + s, 'metacarpal2.' + s);
  nimm(h.palm, 'metacarpal3.' + s, 'metacarpal4.' + s);
  h.f.forEach((fk, i) => fk.forEach((n, j) => { kn(n, j ? fk[j - 1] : (i >= 3 ? h.palm : h.wrist), 'finger' + (i + 1) + '-' + (j + 1) + '.' + s); nimm(n, 'finger' + (i + 1) + '-' + (j + 1) + '.' + s); }));
  kn(s + '_oberschenkel', 'becken', 'upperleg01.' + s); kn(s + '_unterschenkel', s + '_oberschenkel', 'lowerleg01.' + s);
  kn(s + '_fuss', s + '_unterschenkel', 'foot.' + s); kn(s + '_zehen', s + '_fuss', 'toe2-1.' + s);
  nimm(s + '_oberschenkel', 'upperleg01.' + s, 'upperleg02.' + s); nimm(s + '_unterschenkel', 'lowerleg01.' + s, 'lowerleg02.' + s);
  nimm(s + '_fuss', 'foot.' + s);
  for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) nimm(s + '_zehen', 'toe' + i + '-' + j + '.' + s);
}

BONES.push('fernglas'); ELTERN.fernglas = 'brust';
const SKEL = L.skelett(), GEW = L.gewichte();
// Gewichte je Eckpunkt
const VG = Array.from({ length: BASIS.length }, () => ({}));
for (const [b, liste] of Object.entries(GEW)) {
  const z = karte[b] || 'kopf';
  for (const [v, w] of liste) VG[v][z] = (VG[v][z] || 0) + w;
}
function vier(v) {
  const a = Object.entries(VG[v]).sort((x, y) => y[1] - x[1]).slice(0, 4);
  const s = a.reduce((t, x) => t + x[1], 0);
  if (!a.length) return [[0, 1]];
  return a.map(([n, w]) => [BONES.indexOf(n), w / s]);
}

// ---------- Formen ----------
const GRUND = {
  m: [['macrodetails/universal-male-young-averagemuscle-averageweight', 1], ['macrodetails/caucasian-male-young', 1]],
  f: [['macrodetails/universal-female-young-averagemuscle-averageweight', 1], ['macrodetails/caucasian-female-young', 1]]
};
const HOEHE = { m: 1.80, f: 1.69 };
// Arme etwas länger: passt besser zu den vorhandenen Armen (models/arms.json)
const ARMLANG = [['measure/measure-upperarm-length-incr', 1], ['measure/measure-lowerarm-length-incr', .7]];
// je drei erfundene Gesichter (Mischungen der freien Formen, keine echte Person)
const GESICHTER = {
  m: [
    [['chin/chin-width-incr', .5], ['chin/chin-prominent-incr', .3], ['head/head-square', .5], ['nose/nose-base-down', .2]],
    [['head/head-oval', .8], ['chin/chin-height-incr', .5], ['mouth/mouth-scale-horiz-incr', .4], ['mouth/mouth-laugh-lines-in', .7], ['cheek/l-cheek-bones-incr', .7], ['cheek/r-cheek-bones-incr', .7], ['cheek/l-cheek-volume-decr', .5], ['cheek/r-cheek-volume-decr', .5], ['eyebrows/eyebrows-trans-down', .5]],
    [['head/head-round', .8], ['macrodetails/african-male-young', .45], ['macrodetails/caucasian-male-young', -.45], ['mouth/mouth-lowerlip-volume-incr', .3], ['cheek/l-cheek-volume-incr', .4], ['cheek/r-cheek-volume-incr', .4]]
  ],
  f: [
    [['head/head-oval', .6], ['mouth/mouth-upperlip-volume-incr', .5], ['mouth/mouth-lowerlip-volume-incr', .4], ['chin/chin-width-decr', .3]],
    [['head/head-round', .6], ['macrodetails/asian-female-young', .5], ['macrodetails/caucasian-female-young', -.5], ['mouth/mouth-angles-up', .3]],
    [['head/head-invertedtriangular', .7], ['chin/chin-height-incr', .2], ['mouth/mouth-scale-horiz-incr', .3], ['cheek/l-cheek-bones-incr', .8], ['cheek/r-cheek-bones-incr', .8], ['mouth/mouth-cupidsbow-incr', .5]]
  ]
};
const BLINZ = [['expression/units/caucasian/eye-left-closure', 1], ['expression/units/caucasian/eye-right-closure', 1]];

function koerper(sex) {
  const roh = L.anwenden(BASIS, GRUND[sex].concat(ARMLANG).filter(x => existiert(x[0])));
  // Maßstab: Füße auf y = 0, Körperhöhe wie HOEHE
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < NB; i++) { lo = Math.min(lo, roh[i][1]); hi = Math.max(hi, roh[i][1]); }
  const s = HOEHE[sex] / (hi - lo);
  const um = P => P.map(p => [p[0] * s, (p[1] - lo) * s, p[2] * s]);
  const V = um(roh);
  const gelenk = n => { const ids = SKEL.joints[n]; const m = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) m[k] += V[i][k] / ids.length; return m; };
  const knochen = BONES.map(n => {
    if (n === 'fernglas') return null;
    const mh = SKEL.bones[KOPF[n]];
    return { n, p: ELTERN[n] == null ? -1 : BONES.indexOf(ELTERN[n]), h: gelenk(mh.head), t: gelenk(mh.tail) };
  });
  // Spitzen der Finger / Zehen
  // Zusatzknochen für das Fernglas (vor der Brust, damit es an die Augen gehoben werden kann)
  { const br = knochen[BONES.indexOf('brust')], y = br.h[1] + .045; let z = 0; for (let i = 0; i < NB; i++) if (Math.abs(V[i][0]) < .06 && Math.abs(V[i][1] - y) < .04) z = Math.max(z, V[i][2]);
    knochen[BONES.indexOf('fernglas')] = { n: 'fernglas', p: BONES.indexOf('brust'), h: [0, y, z + .062], t: [0, y + .08, z + .062] }; }
  const gesichter = GESICHTER[sex].map(g => um(L.anwenden(roh, g.filter(x => existiert(x[0])))));
  const blinz = um(L.anwenden(roh, BLINZ)).map((p, i) => M.sub(p, V[i]));
  const augen = ['l', 'r'].map(k => {
    const ids = [...new Set(G['helper-' + k + '-eye'].flat())];
    const m = [0, 0, 0]; for (const i of ids) for (let j = 0; j < 3; j++) m[j] += V[i][j] / ids.length;
    let r = 0; for (const i of ids) r += M.len(M.sub(V[i], m)) / ids.length;
    return { m, r };
  });
  return { sex, V, knochen, gesichter, blinz, augen, massstab: s, unten: lo };
}
function existiert(n) { try { L.ziel(n); return true; } catch (e) { console.warn('Form fehlt:', n); return false; } }

// Lippenmaske aus den Lippen-Formen (welche Punkte bewegen sich beim Volumen)
function lippen() {
  const w = new Float32Array(BASIS.length);
  for (const n of ['mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-incr']) {
    let mx = 0; for (const [, x, y, z] of L.ziel(n)) mx = Math.max(mx, Math.hypot(x, y, z));
    for (const [i, x, y, z] of L.ziel(n)) w[i] = Math.max(w[i], M.stufe(Math.hypot(x, y, z) / mx, .22, .6));
  }
  return w;
}

const flaeche = () => G.body.filter(f => f.every(i => i < NB));
const wimpern = () => Object.keys(G).filter(n => n.includes('eyelashes')).flatMap(n => G[n]);
module.exports = { koerper, BONES, ELTERN, VG, vier, flaeche, wimpern, lippen, NB, HAND, G };
