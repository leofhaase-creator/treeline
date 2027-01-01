// 3D-Karte: eine Scheibe, darauf Inseln aus Punkten (ein einziges THREE.Points mit eigenem Shader).
import * as THREE from '../lib/three.module.min.js';
import { sicher } from './daten.js';

const R = 100, GOLD = Math.PI * (3 - Math.sqrt(5)), FOV = 34;
const WEISS = new THREE.Color(0xffffff);
const TON = { warm: '#e8c48e', kuehl: '#a9c2f0' };
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const weich = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const VERTEX = /* glsl */`
attribute vec3 aStart; attribute float aGroesse, aHell, aRosa, aInsel, aVerz, aMarke;
uniform float uZeit, uSkala, uDpr, uFokus, uFokusK, uSuche, uWahl;
varying float vHell, vRosa, vMarke, vGross;
void main() {
  float t = clamp((uZeit - aVerz) / 1.4, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - t, 3.0);
  vec3 p = mix(aStart, position, e);
  p.y += sin(e * 3.14159) * 9.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float matt = 1.0, gross = aGroesse;
  if (uFokus > -0.5 && abs(aInsel - uFokus) > 0.5) matt *= 1.0 - 0.8 * uFokusK;
  float marke = aMarke;
  if (uSuche > 0.0) {
    if (marke > 0.5 && marke < 1.5) { gross *= 1.0 + 0.7 * uSuche; matt = 1.0; }
    else if (marke < 0.5) matt *= 1.0 - 0.86 * uSuche;
  }
  if (uWahl > 0.5) {
    if (marke > 1.5) { gross *= marke > 2.5 ? 2.6 : 1.7; matt = 1.0; }
    else matt *= 0.4;
  }
  vHell = aHell * matt * e; vRosa = aRosa; vMarke = marke;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(gross * uSkala / -mv.z, 2.0, 34.0) * uDpr * 1.5;
  vGross = gl_PointSize;
}`;

const FRAGMENT = /* glsl */`
uniform vec3 uTon, uRosa; uniform float uSuche, uWahl;
varying float vHell, vRosa, vMarke, vGross;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float kern = 1.0 - smoothstep(0.62 - 2.0 / vGross, 0.62 + 1.0 / vGross, r);
  float hof = (1.0 - smoothstep(0.3, 1.0, r)) * 0.22;
  vec3 ton = linearToOutputTexel(vec4(uTon, 1.0)).rgb;
  vec3 farbe = mix(vec3(0.95, 0.93, 0.89), ton, 0.28);
  farbe = mix(farbe, linearToOutputTexel(vec4(uRosa, 1.0)).rgb, vRosa);
  bool wach = (uSuche > 0.5 && vMarke > 0.5) || (uWahl > 0.5 && vMarke > 1.5);
  if (wach) farbe = mix(vec3(1.0), ton, vMarke > 2.5 ? 0.1 : 0.55);
  float a = clamp((kern + hof * (wach ? 2.2 : 1.0)) * (wach ? 1.0 : vHell), 0.0, 1.0);
  if (a < 0.012) discard;
  gl_FragColor = vec4(farbe * a, a);
}`;

function leuchtBild(innen) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  v.addColorStop(0, `rgba(255,255,255,${innen})`); v.addColorStop(.45, `rgba(255,255,255,${innen * .35})`); v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Verteilt die Inseln auf einem Kreis und die Einträge je Insel wie eine Sonnenblume.
function anordnen(d) {
  const inseln = d.inseln.map((i, nr) => ({ ...i, nr, n: i.eintraege.length, r: 1.3 * Math.sqrt(i.eintraege.length) }));
  const abstand = R - Math.max(...inseln.map(i => i.r)) - 4;
  const breite = inseln.map(i => 2 * Math.asin(Math.min(.95, i.r / abstand)));
  const rest = (2 * Math.PI - breite.reduce((a, b) => a + b, 0)) / inseln.length;
  let w = -breite[0] / 2;
  inseln.forEach((i, k) => {
    const mitte = w + breite[k] / 2, D = R - i.r - 4;
    w += breite[k] + rest;
    i.x = Math.sin(mitte) * D; i.z = Math.cos(mitte) * D; i.h = i.r * .5;
    const liste = [...i.eintraege].sort((a, b) => d.nachbarn.get(b.id).length - d.nachbarn.get(a.id).length || a.id - b.id);
    liste.forEach((e, j) => {
      const q = (j + .5) / liste.length, rho = i.r * Math.sqrt(q), phi = j * GOLD;
      e.grad = d.nachbarn.get(e.id).length;
      e.ort = new THREE.Vector3(i.x + rho * Math.cos(phi), 1 + i.h * (1 - q) + Math.min(e.grad, 24) * .28, i.z + rho * Math.sin(phi));
      e.inselNr = k; e.rosa = i.wichtig && q < .16 ? 1 : 0;
    });
    i.hoch = Math.max(...liste.map(e => e.ort.y));
  });
  return inseln;
}

export function baueGedaechtnis({ canvas, schilder, kern, daten, ruhig, melde }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const szene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(FOV, 1, 1, 3000);
  const inseln = anordnen(daten);
  const ton = new THREE.Color(TON.warm), tonZiel = new THREE.Color(TON.warm);

  // ---------- Scheibe ----------
  const toene = [];   // Materialien, die sich mit der Lichtstimmung färben
  const linie = (punkte, deckung, schleife = true) => {
    const m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: deckung, depthWrite: false });
    toene.push(m);
    const l = new (schleife ? THREE.LineLoop : THREE.LineSegments)(new THREE.BufferGeometry().setFromPoints(punkte), m);
    szene.add(l); return l;
  };
  const kreis = (r, x = 0, y = 0, z = 0, n = 160) => Array.from({ length: n }, (_, i) => new THREE.Vector3(x + r * Math.cos(i / n * 2 * Math.PI), y, z + r * Math.sin(i / n * 2 * Math.PI)));
  const flaeche = (geo, opt, x, y, z) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...opt }));
    geo.rotateX(-Math.PI / 2); m.position.set(x, y, z); m.renderOrder = -2; szene.add(m); return m;
  };
  flaeche(new THREE.CircleGeometry(R * 1.04, 128), { color: 0x05070d, opacity: .34 }, 0, -.4, 0);
  const gitter = [];
  for (let s = -90; s <= 90; s += 10) {
    const h = Math.sqrt(R * R - s * s);
    gitter.push(new THREE.Vector3(s, 0, -h), new THREE.Vector3(s, 0, h), new THREE.Vector3(-h, 0, s), new THREE.Vector3(h, 0, s));
  }
  linie(gitter, .07, false);
  linie(kreis(R), .42); linie(kreis(R * 1.035), .24); linie(kreis(R * .62), .08);
  const striche = [];
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * 2 * Math.PI, b = i % 10 ? 1.052 : 1.07;
    striche.push(new THREE.Vector3(Math.cos(a) * R * 1.035, 0, Math.sin(a) * R * 1.035), new THREE.Vector3(Math.cos(a) * R * b, 0, Math.sin(a) * R * b));
  }
  linie(striche, .2, false);
  linie(kreis(11), .55); linie(kreis(8), .22);
  const glut = leuchtBild(1);
  const kernLicht = new THREE.Sprite(new THREE.SpriteMaterial({ map: glut, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  kernLicht.position.y = 2; kernLicht.scale.set(17, 17, 1); szene.add(kernLicht);
  toene.push(kernLicht.material);

  const sockel = leuchtBild(.55);
  for (const i of inseln) {
    i.grund = flaeche(new THREE.PlaneGeometry(i.r * 3, i.r * 3), { map: sockel, opacity: .17, color: i.wichtig ? 0xd9a0a6 : 0xffffff }, i.x, .1, i.z);
    i.rand = linie(kreis(i.r + 2, i.x, .15, i.z, 96), .17);
    if (i.wichtig) i.rand.material.userData.rosa = true;
  }

  // ---------- Punkte ----------
  const alle = daten.eintraege, n = alle.length;
  const pos = new Float32Array(n * 3), start = new Float32Array(n * 3), gross = new Float32Array(n), hell = new Float32Array(n),
    rosa = new Float32Array(n), insel = new Float32Array(n), verz = new Float32Array(n), marke = new Float32Array(n);
  const stelle = new Map();
  alle.forEach((e, k) => {
    stelle.set(e.id, k);
    e.ort.toArray(pos, k * 3);
    start.set([(Math.random() - .5) * 6, 2, (Math.random() - .5) * 6], k * 3);
    gross[k] = .92 + Math.min(e.grad, 20) * .045;
    hell[k] = .46 + .54 * Math.min(1, e.grad / 7);
    rosa[k] = e.rosa; insel[k] = e.inselNr; verz[k] = Math.random() * .6;
  });
  const geo = new THREE.BufferGeometry();
  const att = (name, a, g) => geo.setAttribute(name, new THREE.BufferAttribute(a, g));
  att('position', pos, 3); att('aStart', start, 3); att('aGroesse', gross, 1); att('aHell', hell, 1);
  att('aRosa', rosa, 1); att('aInsel', insel, 1); att('aVerz', verz, 1); att('aMarke', marke, 1);
  const u = {
    uZeit: { value: ruhig ? 10 : 0 }, uSkala: { value: 1 }, uDpr: { value: 1 }, uFokus: { value: -1 }, uFokusK: { value: 0 },
    uSuche: { value: 0 }, uWahl: { value: 0 }, uTon: { value: ton }, uRosa: { value: new THREE.Color('#dd9fa8') },
  };
  const wolke = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  wolke.frustumCulled = false; wolke.renderOrder = 2; szene.add(wolke);

  const faeden = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  faeden.frustumCulled = false; faeden.renderOrder = 1; szene.add(faeden);

  // ---------- Schilder ----------
  for (const i of inseln) {
    i.schild = document.createElement('button');
    i.schild.className = 'schild' + (i.wichtig ? ' wichtig' : '');
    i.schild.innerHTML = `<i></i>${sicher(i.name)} <small>${i.n}</small>`;
    i.schild.addEventListener('click', () => fokus(i.nr));
    i.faden = document.createElement('div'); i.faden.className = 'faden';
    schilder.append(i.faden, i.schild);
    i.platz = [0, 0];
  }

  // ---------- Kamera ----------
  let W = 1, H = 1, basis = 300, blickH = 0;
  const jetzt = { yaw: .35, el: .72, dist: 300, x: 0, z: 0 };
  let flug = null, fokusNr = -1, wahl = null, sucheAn = false, karteMass = [0, 0];
  const versatz = [0, 0];
  const schwung = { yaw: 0, el: 0 };
  let letzteBeruehrung = 0, zeit = ruhig ? 10 : 0;
  const ziel = new THREE.Vector3(), v = new THREE.Vector3();
  const freiOben = 44, freiUnten = 62;

  function stelleKamera(s, cam = kamera) {
    ziel.set(s.x, 0, s.z);
    cam.position.set(s.x + s.dist * Math.cos(s.el) * Math.sin(s.yaw), s.dist * Math.sin(s.el), s.z + s.dist * Math.cos(s.el) * Math.cos(s.yaw));
    cam.lookAt(ziel); cam.updateMatrixWorld();
  }
  const probe = new THREE.PerspectiveCamera(FOV, 1, 1, 3000);
  // Kleinster Abstand, bei dem ein Kreis (Radius r, Höhe h) ganz ins freie Feld passt. Liefert auch die Bildmitte.
  function passe(r, h, el) {
    probe.aspect = W / H; probe.updateProjectionMatrix();
    const frei = Math.max(120, H - freiOben - freiUnten);
    let a = 20, b = 2500, mitte = 0;
    for (let k = 0; k < 22; k++) {
      const d = (a + b) / 2;
      stelleKamera({ yaw: 0, el, dist: d, x: 0, z: 0 }, probe);
      let x0 = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 24; j++) for (const y of [0, h]) {
        const q = j / 24 * 2 * Math.PI, s = y ? .82 : 1;
        v.set(Math.cos(q) * r * s, y, Math.sin(q) * r * s).project(probe);
        x0 = Math.max(x0, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      if (x0 <= .97 && (y1 - y0) / 2 * H <= frei) { b = d; mitte = (1 - (y0 + y1) / 2) / 2 * H - (freiOben + frei / 2); } else a = d;
    }
    return { dist: b, mitte };
  }
  const grundNeigung = () => klemm(1.45 - (W / H) * .6, .62, 1.18);

  function flieg(nach, dauer = 1.2) {
    let dy = (nach.yaw ?? jetzt.yaw) - jetzt.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    schwung.yaw = schwung.el = 0;
    const bis = { ...jetzt, ...nach, yaw: jetzt.yaw + dy };
    if (ruhig) { Object.assign(jetzt, bis); flug = null; return; }
    flug = { von: { ...jetzt }, bis, t: 0, dauer };
  }

  function ansichtUebersicht() {
    const el = grundNeigung(), p = passe(R * 1.07, 16, el);
    basis = p.dist; blickH = p.mitte;
    return { el, dist: p.dist, x: 0, z: 0 };
  }

  function fokus(nr, { still = false } = {}) {
    const hatteWahl = !!wahl;
    waehle(null, { still: true });
    if (hatteWahl && !still) melde.auswahl(null);
    fokusNr = nr === null || nr < 0 ? -1 : (nr + inseln.length) % inseln.length;
    if (fokusNr < 0) flieg(ansichtUebersicht());
    else {
      u.uFokus.value = fokusNr;
      const i = inseln[fokusNr], el = klemm(grundNeigung() + .22, .75, 1.15), p = passe(i.r * 1.25, i.hoch, el);
      blickH = p.mitte;
      flieg({ el, dist: p.dist, x: i.x, z: i.z, yaw: Math.atan2(i.x, i.z) });
    }
    letzteBeruehrung = zeit;
    if (!still) melde.fokus(fokusNr < 0 ? null : inseln[fokusNr], fokusNr, inseln.length);
  }

  function markiere() { geo.attributes.aMarke.needsUpdate = true; }
  let treffer = null;
  function setzeTreffer(liste) {
    treffer = liste && new Set(liste.map(e => e.id));
    sucheAn = !!treffer;
    if (!wahl) { alle.forEach((e, k) => marke[k] = treffer?.has(e.id) ? 1 : 0); markiere(); }
  }

  function waehle(id, { still = false } = {}) {
    wahl = id === null || id === undefined ? null : daten.nachId.get(id);
    marke.fill(0);
    if (wahl) {
      for (const nb of daten.nachbarn.get(wahl.id)) marke[stelle.get(nb)] = 2;
      marke[stelle.get(wahl.id)] = 3;
      const punkte = [];
      for (const nb of daten.nachbarn.get(wahl.id)) {
        const a = wahl.ort, b = daten.nachId.get(nb).ort;
        const m = a.clone().add(b).multiplyScalar(.5); m.y = Math.max(a.y, b.y) + a.distanceTo(b) * .28 + 3;
        const p = new THREE.QuadraticBezierCurve3(a, m, b).getPoints(28);
        for (let k = 0; k < 28; k++) punkte.push(p[k], p[k + 1]);
      }
      faeden.geometry.dispose();
      faeden.geometry = new THREE.BufferGeometry().setFromPoints(punkte);
      faeden.geometry.setDrawRange(0, ruhig ? punkte.length : 0);
    } else if (treffer) alle.forEach((e, k) => marke[k] = treffer.has(e.id) ? 1 : 0);
    faeden.visible = !!wahl; u.uWahl.value = wahl ? 1 : 0;
    markiere();
    if (!still) melde.auswahl(wahl);
  }

  function zeige(id) {
    const e = daten.nachId.get(id);
    if (!e) return;
    if (fokusNr !== e.inselNr) fokus(e.inselNr);
    waehle(id);
  }

  // ---------- Bedienung ----------
  const finger = new Map();
  let tipp = null, paar = null;
  const zoomen = f => { jetzt.dist = klemm(jetzt.dist / f, basis / 7, basis * 1.5); };
  function schiebe(dx, dy) {
    const s = 2 * jetzt.dist * Math.tan(FOV * Math.PI / 360) / H;
    const c = Math.cos(jetzt.yaw), si = Math.sin(jetzt.yaw), vor = dy / Math.max(.45, Math.sin(jetzt.el));
    jetzt.x = klemm(jetzt.x - (dx * c + vor * si) * s, -R, R);
    jetzt.z = klemm(jetzt.z - (-dx * si + vor * c) * s, -R, R);
  }
  const ort = ev => { const b = canvas.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  const paarMass = () => { const [a, b] = [...finger.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };

  canvas.addEventListener('pointerdown', ev => {
    canvas.setPointerCapture(ev.pointerId);
    const [x, y] = ort(ev);
    finger.set(ev.pointerId, { x, y });
    flug = null; schwung.yaw = schwung.el = 0; letzteBeruehrung = zeit;
    if (finger.size === 1) tipp = { x, y, t: performance.now(), schieben: ev.button > 0 || ev.shiftKey };
    else { tipp = null; paar = paarMass(); }
  });
  canvas.addEventListener('pointermove', ev => {
    const f = finger.get(ev.pointerId);
    if (!f) return;
    const [x, y] = ort(ev), dx = x - f.x, dy = y - f.y;
    f.x = x; f.y = y; letzteBeruehrung = zeit;
    if (finger.size >= 2) {
      const m = paarMass();
      if (paar && paar.d > 0) { zoomen(m.d / paar.d); schiebe(m.x - paar.x, m.y - paar.y); }
      paar = m; return;
    }
    if (tipp && Math.hypot(x - tipp.x, y - tipp.y) > 9) tipp.bewegt = true;
    if (tipp?.schieben) return schiebe(dx, dy);
    const dYaw = -dx * .0062, dEl = dy * .005;
    jetzt.yaw += dYaw; jetzt.el = klemm(jetzt.el + dEl, .22, 1.5);
    schwung.yaw = dYaw * 60; schwung.el = dEl * 60;
    if (tipp) tipp.zuletzt = performance.now();
  });
  const los = ev => {
    if (!finger.delete(ev.pointerId)) return;
    paar = null;
    if (finger.size) { tipp = null; schwung.yaw = schwung.el = 0; return; }
    if (tipp && !tipp.bewegt && ev.type === 'pointerup' && performance.now() - tipp.t < 600) { schwung.yaw = schwung.el = 0; antippen(tipp.x, tipp.y); }
    else if (ruhig || !tipp || performance.now() - (tipp.zuletzt || 0) > 90) schwung.yaw = schwung.el = 0;
    tipp = null;
  };
  canvas.addEventListener('pointerup', los);
  canvas.addEventListener('pointercancel', los);
  canvas.addEventListener('wheel', ev => { ev.preventDefault(); flug = null; letzteBeruehrung = zeit; zoomen(Math.exp(-ev.deltaY * .0015)); }, { passive: false });
  canvas.addEventListener('contextmenu', ev => ev.preventDefault());

  const aufSchirm = p => { v.copy(p).project(kamera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };

  // Nächster Punkt im Umkreis von 24 Pixeln; die gewählte Insel hat Vorrang.
  function antippen(x, y) {
    let best = null, wert = 1e9;
    for (const e of alle) {
      const [px, py, pz] = aufSchirm(e.ort), d = Math.hypot(px - x, py - y);
      if (d > 24 || pz > 1) continue;
      const w = d + pz * 4 + (fokusNr >= 0 && e.inselNr !== fokusNr ? 100 : 0) - (sucheAn && treffer.has(e.id) ? 30 : 0);
      if (w < wert) { wert = w; best = e; }
    }
    if (best) return fokusNr === best.inselNr ? waehle(best.id) : fokus(best.inselNr);
    if (wahl) return waehle(null);
    if (fokusNr >= 0) fokus(null);
  }

  // ---------- Bild ----------
  const trifft = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  let hindernisse = [];
  function messeHindernisse() {
    const o = canvas.getBoundingClientRect();
    hindernisse = [...canvas.parentElement.querySelectorAll('#darstellung, #steuerleiste > *, #karte:not([hidden]), #treffer:not([hidden])'), ...(document.querySelectorAll('#frage:not([hidden])'))]
      .map(el => { const r = el.getBoundingClientRect(); return [r.left - o.left - 4, r.top - o.top - 4, r.width + 8, r.height + 8]; })
      .filter(r => r[2] > 8);
    const k = canvas.parentElement.querySelector('#karte:not([hidden])');
    karteMass = k ? [k.offsetWidth, k.offsetHeight] : [0, 0];
  }

  function setzeSchilder() {
    const mitte = aufSchirm(v.set(0, 2, 0).clone());
    kern.style.transform = `translate(${mitte[0] - 32}px, ${mitte[1] - 32}px)`;
    const imBlick = fokusNr < 0 && mitte[0] > 30 && mitte[0] < W - 30;
    kern.style.visibility = imBlick ? '' : 'hidden';
    kernLicht.material.opacity = 1 - .8 * u.uFokusK.value;
    const steil = jetzt.el > .85, schmal = W < 520, h = schmal ? 24 : 28;
    const liste = inseln.map(i => {
      // Bei steiler Kamera oder herangeholter Insel sitzt das Schild am hinteren Rand und lässt die Punkte frei.
      const p = steil || i.nr === fokusNr
        ? new THREE.Vector3(i.x - Math.sin(jetzt.yaw) * i.r * 1.05, i.hoch * .3, i.z - Math.cos(jetzt.yaw) * i.r * 1.05)
        : new THREE.Vector3(i.x, i.hoch + 3, i.z);
      const fern = kamera.position.distanceTo(p), s = aufSchirm(p);
      // Fläche der Insel auf dem Schirm (Mitte und Halbachsen) zum Bewerten der Plätze.
      const m = aufSchirm(v.set(i.x, i.hoch * .4, i.z).clone());
      const seit = aufSchirm(v.set(i.x + Math.cos(jetzt.yaw) * i.r, i.hoch * .4, i.z - Math.sin(jetzt.yaw) * i.r).clone());
      i.bild = [m[0], m[1], Math.hypot(seit[0] - m[0], seit[1] - m[1]) * .85];
      return { i, x: s[0], y: s[1], fern, vorn: s[2] < 1 };
    }).sort((a, b) => (b.i.nr === fokusNr) - (a.i.nr === fokusNr) || a.fern - b.fern);
    const belegt = imBlick ? [...hindernisse, [mitte[0] - 36, mitte[1] - 16, 72, 62]] : [...hindernisse];
    // Wie viel vom Schild liegt auf einer Inselfläche? Fremde zählen stark, die eigene wenig.
    const auflage = (r, eigene) => {
      let summe = 0;
      for (const j of inseln) {
        const [x, y, rad] = j.bild;
        let drin = 0;
        for (const fx of [.08, .3, .5, .7, .92]) if (Math.hypot(r[0] + r[2] * fx - x, (r[1] + r[3] / 2 - y) * 1.15) < rad) drin++;
        summe += drin * (j === eigene ? 6 : 22);
      }
      return summe;
    };
    for (const s of liste) {
      const { i } = s;
      const w = i.breite || (i.breite = i.schild.offsetWidth || 100);
      const draussen = !s.vorn || s.x < -30 || s.x > W + 30 || s.y < 0 || s.y > H + 20;
      let platz = null, best = 1e9;
      if (!draussen) {
        const versuch = (dx, dy) => {
          const r = [klemm(s.x - w / 2 + dx, 4, W - w - 4), klemm(s.y - h - 4 + dy, 4, H - h - 4), w, h];
          if (belegt.some(b => trifft([r[0] - 2, r[1] - 2, w + 4, h + 4], b))) return;
          const weg = Math.hypot(r[0] + w / 2 - s.x, r[1] + h / 2 - s.y);
          const wert = auflage(r, i) + weg * .7 - (dx === i.platz[0] && dy === i.platz[1] ? 12 : 0);
          if (wert < best) { best = wert; platz = [r, [dx, dy]]; }
        };
        versuch(...i.platz);
        for (let k = 0; k < 7; k++) for (const dy of k ? [-k * (h + 3), k * (h + 3)] : [0]) for (const dx of [0, -w * .45, w * .45, -w * .8, w * .8]) versuch(dx, dy);
      }
      i.schild.style.visibility = platz ? '' : 'hidden';
      i.faden.style.display = 'none';
      if (!platz) continue;
      const [r, d] = platz;
      i.platz = d; belegt.push(r);
      let deck = klemm(1 - (s.fern - jetzt.dist) / R * .5, .52, 1);
      if (fokusNr >= 0 && i.nr !== fokusNr) deck *= .45;
      i.schild.style.transform = `translate(${r[0]}px, ${r[1]}px)`;
      i.schild.style.opacity = deck;
      i.schild.style.zIndex = Math.round(deck * 10);
      const ax = klemm(s.x, r[0] + 8, r[0] + w - 8), ay = r[1] > s.y ? r[1] : r[1] + h, lang = Math.hypot(s.x - ax, s.y - ay);
      if (lang > 9) Object.assign(i.faden.style, { display: 'block', height: lang + 'px', opacity: deck, transform: `translate(${ax}px, ${ay}px) rotate(${Math.atan2(ax - s.x, s.y - ay)}rad)` });
    }
  }

  function groesse() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (w === W && h === H && dpr === u.uDpr.value) return;
    const zoom = basis / jetzt.dist, erst = W === 1;
    W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    u.uDpr.value = dpr;
    kamera.aspect = W / H;
    u.uSkala.value = H / (2 * Math.tan(FOV * Math.PI / 360)) / 1.5;
    messeHindernisse();
    for (const i of inseln) { i.breite = 0; i.platz = [0, 0]; }
    if (fokusNr >= 0) { const nr = fokusNr, k = wahl?.id; fokus(nr, { still: true }); if (k !== undefined) waehle(k, { still: true }); if (flug) { Object.assign(jetzt, flug.bis); flug = null; } return; }
    const g = ansichtUebersicht();
    Object.assign(jetzt, erst ? g : { dist: basis / zoom, el: g.el });
  }

  let raf = 0, sichtbar = false, vorher = 0, drehen = !ruhig, prozent = 0;
  function bild(ms) {
    raf = requestAnimationFrame(bild);
    const dt = Math.min(.05, (ms - (vorher || ms)) / 1000);
    vorher = ms; zeit += dt; u.uZeit.value = zeit;
    if (flug) {
      flug.t += dt / flug.dauer;
      const k = weich(Math.min(1, flug.t));
      for (const n2 in jetzt) jetzt[n2] = flug.von[n2] + (flug.bis[n2] - flug.von[n2]) * k;
      if (flug.t >= 1) flug = null;
    } else if (!finger.size) {
      jetzt.yaw += schwung.yaw * dt; jetzt.el = klemm(jetzt.el + schwung.el * dt, .22, 1.5);
      const brems = Math.exp(-3.6 * dt); schwung.yaw *= brems; schwung.el *= brems;
      if (drehen && !ruhig && !wahl && fokusNr < 0 && !sucheAn && zeit - letzteBeruehrung > 3) jetzt.yaw += .028 * dt;
    }
    const s = ruhig ? 1 : 1 - Math.exp(-6 * dt);
    u.uFokusK.value += ((fokusNr >= 0 ? 1 : 0) - u.uFokusK.value) * s;
    if (fokusNr < 0 && u.uFokusK.value < .02) u.uFokus.value = -1;
    u.uSuche.value += ((sucheAn ? 1 : 0) - u.uSuche.value) * s;
    ton.lerp(tonZiel, ruhig ? 1 : 1 - Math.exp(-4 * dt));
    for (const m of toene) m.color.copy(m.userData.rosa ? u.uRosa.value : ton).lerp(WEISS, m.userData.rosa ? 0 : .45);
    for (const i of inseln) {
      const matt = fokusNr >= 0 && i.nr !== fokusNr ? 1 - .75 * u.uFokusK.value : 1;
      i.grund.material.opacity = .17 * matt; i.rand.material.opacity = (i.wichtig ? .34 : .17) * matt;
    }
    if (wahl) {
      const alleP = faeden.geometry.attributes.position?.count || 0;
      faeden.geometry.setDrawRange(0, Math.min(alleP, faeden.geometry.drawRange.count + Math.ceil(alleP * dt * 2.2 / 2) * 2));
    }
    // Bild verschieben, damit die Karte mittig sitzt und die Infokarte nichts verdeckt.
    const schmal = karteMass[0] > W * .7;
    versatz[0] += ((schmal ? 0 : karteMass[0] / 2) - versatz[0]) * s;
    versatz[1] += ((schmal ? karteMass[1] / 2 : blickH) - versatz[1]) * s;
    kamera.setViewOffset(W, H, versatz[0], versatz[1], W, H);
    stelleKamera(jetzt);
    renderer.render(szene, kamera);
    setzeSchilder();
    const p = Math.round(basis / jetzt.dist * 100);
    if (p !== prozent) melde.zoom(prozent = p);
  }

  const lauf = () => {
    const soll = sichtbar && !document.hidden && !renderer.getContext().isContextLost();
    if (soll && !raf) { vorher = 0; raf = requestAnimationFrame(bild); }
    else if (!soll && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  document.addEventListener('visibilitychange', lauf);
  canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); lauf(); melde.verloren(true); });
  canvas.addEventListener('webglcontextrestored', () => { melde.verloren(false); lauf(); });
  new ResizeObserver(() => { groesse(); }).observe(canvas);

  return {
    fokus, zeige, setzeTreffer,
    schritt: r => fokus(fokusNr < 0 ? (r > 0 ? 0 : inseln.length - 1) : fokusNr + r),
    abwaehlen: () => waehle(null),
    aktiv(an) { sichtbar = an; if (an) { groesse(); messeHindernisse(); } lauf(); },
    neuMessen: messeHindernisse,
    stimmung: s => tonZiel.set(TON[s] || TON.warm),
    drehen: an => { drehen = an; },
    get laeuft() { return !!raf; },
    // für die Prüfung: Bildschirmlage eines Eintrags und Zustand der Kamera
    lage: id => aufSchirm(daten.nachId.get(id).ort),
    zustand: () => ({ ...jetzt, fokus: fokusNr, wahl: wahl?.id ?? null, zoom: prozent }),
  };
}
