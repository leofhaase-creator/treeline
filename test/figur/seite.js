'use strict';
// Bedienung der Testseite: vier Ansichten, Umziehen, Werte, Steuerung. Auswahl bleibt im Gerät (Schlüssel „figur-auswahl“).
const FIGUR_SEITE = (() => {
  const $ = s => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z), W = FIGUR_WERTE, B = FIGUR_BEWEGEN;
  const SCHLUESSEL = 'figur-auswahl';
  const Z = { ansicht: 'umziehen', reiter: 'saetze', jahr: 'sommer', tag: 'tag', wild: false, draussen: 'quad', steht: false, halt: false, fertig: false, bilder: 0, offen: true };
  let R, C, szenen = {}, blick, auswahl;
  const dreh = { umziehen: { a: .3, h: .06, r: 3.45, ziel: .93 }, bewegen: { a: 0, h: .28, r: 3.6 }, sicht: { a: 0, h: -1.18 }, draussen: { a: .5, h: .2, r: 4.2 } };
  const joy = { x: 0, y: 0, an: false };
  let kreis = 0;

  const laden = () => { try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || {}; } catch (e) { return {}; } };
  const sichern = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(FIGUR.auswahl)); } catch (e) {} };

  // ---------- Oberfläche ----------
  const knopf = (text, an, tun, extra) => { const b = document.createElement('button'); b.className = 'k' + (an ? ' an' : '') + (extra ? ' ' + extra : ''); b.textContent = text; b.addEventListener('click', tun); return b; };
  const reihe = (el, titel) => { if (titel) { const h = document.createElement('h4'); h.textContent = titel; el.appendChild(h); } const d = document.createElement('div'); d.className = 'z'; el.appendChild(d); return d; };
  const REITER = [['saetze', 'Sätze'], ['person', 'Person'], ['kopf', 'Kopf'], ['jacke', 'Jacke'], ['hose', 'Hose'], ['hand', 'Hände'], ['schuh', 'Schuhe'], ['dazu', 'Dazu']];

  async function anziehen(teil) { $('#lade').style.display = 'block'; try { await FIGUR.anziehen(teil); sichern(); } catch (e) { melde('Teil konnte nicht geladen werden'); console.error(e); } $('#lade').style.display = 'none'; zeichneUI(); }

  function zeichneUI() {
    const a = FIGUR.auswahl;
    const m = $('#modus'); m.innerHTML = '';
    for (const [id, t] of [['umziehen', 'Umziehen'], ['bewegen', 'Bewegen'], ['sicht', 'Eigene Sicht'], ['draussen', 'Draußen']]) m.appendChild(knopf(t, Z.ansicht === id, () => ansicht(id)));
    const tafel = $('#tafel'), reiter = $('#reiter'), inhalt = $('#inhalt'); inhalt.innerHTML = ''; reiter.innerHTML = '';
    tafel.style.display = Z.ansicht === 'umziehen' ? 'flex' : 'none';
    $('#werte').style.display = Z.ansicht === 'umziehen' ? 'block' : 'none';
    $('#joy').style.display = Z.ansicht === 'bewegen' ? 'block' : 'none';
    const tun = $('#tun'); tun.innerHTML = ''; tun.style.display = Z.ansicht === 'umziehen' ? 'none' : 'grid'; tun.className = Z.ansicht;
    const oben = $('#oben'); oben.innerHTML = '';
    if (Z.ansicht === 'umziehen') {
      for (const [id, t] of REITER) reiter.appendChild(knopf(t, Z.reiter === id, () => { Z.reiter = id; zeichneUI(); }));
      if (Z.reiter === 'saetze') { const r = reihe(inhalt); for (const [id, s] of Object.entries(W.saetze)) r.appendChild(knopf(s.name, ['kopf', 'jacke', 'hose', 'hand', 'schuh', 'rucksack', 'fernglas'].every(k => a[k] === s[k]), () => anziehen('satz:' + id), 'breit')); }
      else if (Z.reiter === 'person') {
        const wahl = (titel, feld, namen, ab) => { const r = reihe(inhalt, titel); namen.forEach((n, i) => r.appendChild(knopf(n, a[feld] === i + (ab || 0), () => anziehen({ [feld]: i + (ab || 0) })))); };
        const g = reihe(inhalt, 'Figur'); for (const [id, t] of [['m', 'Mann'], ['f', 'Frau']]) g.appendChild(knopf(t, a.geschlecht === id, () => anziehen({ geschlecht: id })));
        wahl('Gesicht', 'gesicht', ['1', '2', '3']); wahl('Hautton', 'haut', ['hell', 'mittel', 'dunkel']); wahl('Haare', 'haar', W.personen.haar[a.geschlecht], 1); wahl('Haarfarbe', 'haarfarbe', W.personen.haarfarbe.map(x => x[0]));
        if (a.geschlecht === 'm') wahl('Bart', 'bart', W.personen.bart);
      } else if (Z.reiter === 'dazu') { for (const [feld, t] of [['rucksack', 'Rucksack'], ['fernglas', 'Fernglas am Gurt']]) { const r = reihe(inhalt, t); r.appendChild(knopf('ohne', !a[feld], () => anziehen({ [feld]: false }))); r.appendChild(knopf('mit', a[feld], () => anziehen({ [feld]: true }))); } }
      else { const r = reihe(inhalt); for (const [id, t] of Object.entries(W.teile[Z.reiter])) r.appendChild(knopf(t.name, a[Z.reiter] === id, () => anziehen({ [Z.reiter]: id }), 'breit')); }
      zeigeWerte();
    }
    const art = (liste, el) => { for (const [id, t] of liste) el.appendChild(knopf(t, B.name === id, () => { bewegung(id); })); };
    if (Z.ansicht === 'bewegen') art([['stehen', 'Stehen'], ['gehen', 'Gehen'], ['laufen', 'Laufen'], ['schleichen', 'Schleichen'], ['hocken', 'Hocken'], ['knien', 'Knien'], ['sitzen', 'Sitzen'], ['leiter', 'Leiter'], ['fahren', 'Fahren'], ['geschultert', 'Gewehr Schulter'], ['anschlag', 'Anschlag'], ['fernglas', 'Fernglas'], ['handy', 'Handy']], tun);
    if (Z.ansicht === 'sicht') art([['bereit', 'Gewehr bereit'], ['anschlag', 'Anschlag'], ['stehen', 'Ohne Gewehr'], ['gehen', 'Gehen'], ['hocken', 'Hocken'], ['fernglas', 'Fernglas']], tun);
    if (Z.ansicht === 'draussen') {
      for (const [id, t] of [['quad', 'Auf dem Quad'], ['foto', 'Foto im Wald']]) oben.appendChild(knopf(t, Z.draussen === id, () => { Z.draussen = id; einrichten(); zeichneUI(); }));
      for (const [id, t] of [['sommer', 'Sommer'], ['herbst', 'Herbst'], ['schnee', 'Schnee']]) tun.appendChild(knopf(t, Z.jahr === id, () => { Z.jahr = id; wetter(); zeichneUI(); }));
      for (const [id, t] of [['tag', 'Tag'], ['abend', 'Abend']]) tun.appendChild(knopf(t, Z.tag === id, () => { Z.tag = id; wetter(); zeichneUI(); }));
      tun.appendChild(knopf('So sieht dich das Wild', Z.wild, () => { Z.wild = !Z.wild; zeichneUI(); }, 'ganz'));
      if (Z.draussen === 'quad') tun.appendChild(knopf(Z.steht ? 'Fahren' : 'Anhalten', false, () => { Z.steht = !Z.steht; zeichneUI(); }, 'ganz'));
      else for (const [id, t] of [['stehen', 'Stehen'], ['geschultert', 'Gewehr Schulter'], ['anschlag', 'Anschlag'], ['fernglas', 'Fernglas'], ['knien', 'Knien'], ['handy', 'Handy']]) tun.appendChild(knopf(t, B.name === id, () => bewegung(id)));
    }
  }
  function zeigeWerte() {
    const w = FIGUR.werte(Z.jahr === 'sommer' ? Z.werteJahr || 'sommer' : Z.werteJahr || Z.jahr), el = $('#werte'); el.innerHTML = '';
    const r = reihe(el); for (const [id, t] of [['fruehling', 'Frühling'], ['sommer', 'Sommer'], ['herbst', 'Herbst'], ['schnee', 'Schnee']]) r.appendChild(knopf(t, w.jahreszeit === id, () => { Z.werteJahr = id; zeigeWerte(); }));
    for (const [name, v] of [['Tarnung', w.tarn], ['Leise', w.leise]]) { const d = document.createElement('div'); d.className = 'bal'; d.innerHTML = '<span>' + name + '</span><i><b style="width:' + v + '%"></b><u></u></i><em>' + v + '</em>'; el.appendChild(d); }
    const h = document.createElement('small'); h.textContent = 'Strich = 50, wie bisher im Spiel'; el.appendChild(h);
  }
  let meldT = 0;
  const melde = t => { const m = $('#msg'); m.textContent = t; m.classList.add('show'); clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('show'), 2600); };

  // ---------- Ansichten ----------
  function bewegung(id) { B.setze(id); if (Z.ansicht === 'bewegen') { figurAufsetzen(); if (B.TEMPO[id]) melde('Läuft im Kreis – mit dem Steuerknopf links selbst lenken'); } zeichneUI(); }
  const geraete = {};
  function figurAufsetzen() {
    const s = szenen[Z.ansicht === 'bewegen' ? 'bewegen' : Z.ansicht === 'draussen' ? 'draussen' : null]; if (!s || Z.ansicht !== 'bewegen') return;
    const o = FIGUR.objekt, n = B.name, p = o.position;
    if (!geraete.bank) { geraete.bank = FIGUR_WELT.bank(.46); geraete.leiter = FIGUR_WELT.leiter(); s.S.add(geraete.bank, geraete.leiter); }
    B.sitzHoehe = .46; B.lenker = null;
    geraete.bank.visible = n === 'sitzen'; geraete.leiter.visible = n === 'leiter';
    for (const g of [geraete.bank, geraete.leiter]) { g.position.set(p.x, s.hoehe(p.x, p.z), p.z); g.rotation.y = o.rotation.y; }
    if (n === 'fahren') FIGUR_WELT.quad().then(q => { if (!geraete.quad) { geraete.quad = q.clone(); szenen.bewegen.S.add(geraete.quad); } geraete.quad.visible = B.name === 'fahren'; geraete.quad.position.set(p.x, s.hoehe(p.x, p.z), p.z); geraete.quad.rotation.y = o.rotation.y; }).catch(e => console.error(e));
    else if (geraete.quad) geraete.quad.visible = false;
  }
  function wetter() { szenen.draussen.wetter(Z.jahr, Z.tag); if (szenen.bewegen) szenen.bewegen.wetter(Z.jahr, Z.tag); }
  function einrichten() {
    const a = Z.ansicht, o = FIGUR.objekt;
    if (!szenen[a]) {
      if (a === 'umziehen') szenen[a] = FIGUR_WELT.huette();
      if (a === 'bewegen') szenen[a] = FIGUR_WELT.landschaft({ lichtung: 11, seed: 3 });
      if (a === 'sicht') szenen[a] = FIGUR_WELT.landschaft({ lichtung: 6, seed: 8, flach: true, sicht: true });
      if (a === 'draussen') szenen[a] = FIGUR_WELT.landschaft({ lichtung: 4, seed: 12, flach: true, sicht: true });
    }
    const s = szenen[a]; s.S.add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); B.boden = () => 0; B.lenker = null;
    if (a === 'umziehen') { B.setze('stehen', true); }
    if (a === 'bewegen') { B.boden = s.hoehe; o.position.set(FIGUR_WELT.wegX(0), 0, 0); if (B.name === 'bereit') B.setze('stehen', true); figurAufsetzen(); }
    if (a === 'sicht') { B.setze('bereit', true); }
    if (a === 'draussen') {
      s.wetter(Z.jahr, Z.tag);
      if (Z.draussen === 'quad') { B.setze('fahren', true); o.position.set(FIGUR_WELT.wegX(0), 0, 0); FIGUR_WELT.quad().then(q => { szenen.draussen.quad = q; if (Z.ansicht === 'draussen') { s.S.add(q); q.visible = Z.draussen === 'quad'; } }).catch(e => { console.error(e); melde('Quad konnte nicht geladen werden'); }); }
      else { B.setze('stehen', true); if (s.quad) s.quad.visible = false; }
    }
    FIGUR.kopfWeg(a === 'sicht');
  }
  function ansicht(id) { if (Z.ansicht === id) return; Z.ansicht = id; einrichten(); zeichneUI(); }

  // ---------- Bild ----------
  function schritt(dt) {
    const o = FIGUR.objekt; if (!o) return;
    const s = szenen[Z.ansicht];
    if (Z.ansicht === 'bewegen') {
      const tempo = B.TEMPO;
      if (joy.an) {
        const m = Math.hypot(joy.x, joy.y);
        if (m > .15) {
          const soll = m > .92 ? 'laufen' : B.name === 'schleichen' ? 'schleichen' : 'gehen';
          if (B.name !== soll) { B.setze(soll); figurAufsetzen(); zeichneUI(); }
          const ziel = dreh.bewegen.a + Math.atan2(-joy.x, -joy.y); let d = ziel - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 6);
          const v = tempo[B.name] * (B.name === 'laufen' ? 1 : Math.min(1, m * 1.2)); o.position.x += Math.sin(o.rotation.y) * v * dt; o.position.z += Math.cos(o.rotation.y) * v * dt;
        }
        kreis = 1;
      } else if (tempo[B.name] && B.blendFertig !== undefined && !Z.halt) {
        const v = tempo[B.name]; o.rotation.y += v / (B.name === 'laufen' ? 4.5 : 2.6) * dt; o.position.x += Math.sin(o.rotation.y) * v * dt; o.position.z += Math.cos(o.rotation.y) * v * dt;
      }
      o.position.x = Math.max(-15, Math.min(15, o.position.x)); o.position.z = Math.max(-15, Math.min(15, o.position.z));
      o.position.y = B.name === 'fahren' || B.name === 'leiter' || B.name === 'sitzen' ? s.hoehe(o.position.x, o.position.z) : s.hoehe(o.position.x, o.position.z);
      if (geraete.leiter && geraete.leiter.visible) geraete.leiter.sprossen.position.y = -((B.leiter()) % .28);
      s.sonne.position.set(o.position.x + 4, o.position.y + 8, o.position.z + 5); s.sonne.target.position.copy(o.position);
    }
    if (Z.ansicht === 'draussen' && Z.draussen === 'quad' && !Z.steht) {
      let z = o.position.z + 2.2 * dt; if (z > 16) z = -16;
      o.position.set(FIGUR_WELT.wegX(z), 0, z); o.rotation.y = Math.atan((FIGUR_WELT.wegX(z + .5) - FIGUR_WELT.wegX(z - .5)));
    }
    if (Z.ansicht === 'draussen') { if (s.quad) { s.quad.position.copy(o.position); s.quad.rotation.y = o.rotation.y; } const t = Z.tag === 'abend'; s.sonne.position.set(o.position.x + (t ? 8 : 4), t ? 2.6 : 8, o.position.z + (t ? 3 : 5)); s.sonne.target.position.copy(o.position); }
    if (B.gewehr && B.gewehr.parent !== o) o.add(B.gewehr);
    FIGUR.update(dt, C);
    kamera();
  }
  function kamera() {
    const o = FIGUR.objekt, d = dreh[Z.ansicht], p = o.position;
    let fov = 36;
    if (Z.ansicht === 'sicht') {
      const k = B.welt.kopf; if (!k) return;
      const auge = FIGUR.basis.kopf.augen[FIGUR.auswahl.gesicht][0], e = V(0, auge[1], auge[2] + .015).sub(FIGUR.ki.map.kopf.ruhe).applyQuaternion(k.q).add(k.p).add(p);
      fov = 72;
      // beim Hinunterschauen den Blickpunkt vorschieben, sonst verdeckt die Brust Beine und Schuhe
      const unten = Math.max(0, Math.min(1, (-d.h - .5) / .45)); const vor = B.name === 'hocken' ? .06 : .2; e.x += Math.sin(o.rotation.y) * vor * unten; e.z += Math.cos(o.rotation.y) * vor * unten;
      C.position.copy(e);
      const h = B.name === 'anschlag' ? Math.max(d.h, -.5) * .1 - .02 : B.name === 'fernglas' ? 0 : d.h;
      C.lookAt(e.x + Math.sin(d.a) * Math.cos(h), e.y + Math.sin(h), e.z + Math.cos(d.a) * Math.cos(h));
    } else {
      // Tafel rechts: Figur in der freien Fläche zentrieren
      const flach = Z.ansicht === 'umziehen' && innerHeight < 500; const nah = flach && d.r > 2 ? d.r * 1.15 : d.r, ziel = Z.ansicht === 'umziehen' ? d.ziel : Z.ansicht === 'draussen' && Z.draussen === 'quad' ? 1.05 : B.name === 'sitzen' || B.name === 'hocken' || B.name === 'knien' ? .75 : .98;
      const basis = Z.ansicht === 'bewegen' ? o.rotation.y * 0 : o.rotation.y;
      const a = (Z.ansicht === 'draussen' && Z.draussen === 'quad' ? basis + Math.PI : 0) + d.a + (Z.ansicht === 'bewegen' ? Math.PI : 0);
      C.position.set(p.x + Math.sin(a) * Math.cos(d.h) * nah, p.y + ziel + Math.sin(d.h) * nah, p.z + Math.cos(a) * Math.cos(d.h) * nah);
      if (Z.ansicht === 'umziehen') { C.position.x = Math.max(-2, Math.min(2, C.position.x)); C.position.z = Math.min(3.38, C.position.z); C.position.x = Math.max(-2.1, C.position.x); C.position.y = Math.max(.15, Math.min(2.6, C.position.y)); }
      C.lookAt(p.x, p.y + ziel, p.z);
    }
    // Blick durchs Fernglas: rundes Bild, Hände und Glas sind dabei nicht im Weg
    const glas = Z.ansicht === 'sicht' && B.name === 'fernglas' && B.blendFertig();
    o.visible = !glas; $('#glasbild').style.display = glas ? 'block' : 'none'; if (glas) fov = 16;
    if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); }
    // Bildmitte neben die Tafel schieben
    const frei = Z.ansicht === 'umziehen' ? $('#tafel').offsetWidth - $('#werte').offsetWidth * .6 : 0;
    const knopfbreite = innerHeight < 500 && (Z.ansicht === 'bewegen' || Z.ansicht === 'draussen') ? $('#tun').offsetWidth * .7 : 0;
    if (knopfbreite) C.setViewOffset(innerWidth, innerHeight, knopfbreite / 2, 0, innerWidth, innerHeight); else if (frei) C.setViewOffset(innerWidth, innerHeight, frei / 2, innerHeight < 500 && dreh.umziehen.r > 2 ? -innerHeight * .06 : 0, innerWidth, innerHeight); else C.clearViewOffset();
  }
  function bild() {
    const s = szenen[Z.ansicht]; if (!s || !FIGUR.objekt) return;
    R.info.reset();
    if (s.spiegel) { C.updateMatrixWorld(); s.spiegel.spiegeln(R, s.S, C); }
    if (Z.ansicht === 'draussen' && Z.wild) blick(s.S, C); else R.render(s.S, C);
  }
  let vorher = 0;
  function lauf(t) { requestAnimationFrame(lauf); const dt = Math.min(.05, (t - vorher) / 1000 || .016); vorher = t; if (Z.halt) return; schritt(dt); bild(); Z.bilder++; }

  // ---------- Finger und Maus ----------
  function steuern() {
    const fl = R.domElement, finger = new Map(); let abstand = 0, start = null;
    fl.addEventListener('pointerdown', e => { fl.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); start = finger.size === 1 ? [e.clientX, e.clientY, performance.now()] : null; });
    fl.addEventListener('pointermove', e => {
      const alt = finger.get(e.pointerId); if (!alt) return;
      finger.set(e.pointerId, [e.clientX, e.clientY]);
      const d = dreh[Z.ansicht];
      if (finger.size === 2) { const [a, b] = [...finger.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (abstand) zoom(abstand / n); abstand = n; return; }
      const dx = e.clientX - alt[0], dy = e.clientY - alt[1];
      if (Z.ansicht === 'sicht') { d.a += dx * .005; d.h = Math.max(-1.35, Math.min(.5, d.h - dy * .005)); }
      else { d.a -= dx * .008; d.h = Math.max(-.15, Math.min(1.1, d.h + dy * .004)); if (Z.ansicht === 'umziehen') d.ziel = Math.max(.35, Math.min(1.75, d.ziel + dy * .0016 * (d.r < 1.8 ? 1 : 0))); }
    });
    const los = e => {
      finger.delete(e.pointerId); abstand = 0;
      if (start && Z.ansicht === 'umziehen' && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8 && performance.now() - start[2] < 500) antippen(e.clientX, e.clientY);
      start = null;
    };
    fl.addEventListener('pointerup', los); fl.addEventListener('pointercancel', los);
    fl.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : .89); }, { passive: false });
    const j = $('#joy'), k = j.firstElementChild; let id = null;
    const zieh = e => { const r = j.getBoundingClientRect(), h = r.width / 2; let x = (e.clientX - r.left - h) / (h - 14), y = (e.clientY - r.top - h) / (h - 14); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.x = x; joy.y = y; k.style.transform = `translate(${x * (h - 30)}px,${y * (h - 30)}px)`; };
    j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); joy.an = true; zieh(e); });
    j.addEventListener('pointermove', e => { if (e.pointerId === id) zieh(e); });
    const weg = () => { id = null; joy.an = false; k.style.transform = ''; if (B.TEMPO[B.name]) { B.setze('stehen'); zeichneUI(); } };
    j.addEventListener('pointerup', weg); j.addEventListener('pointercancel', weg);
    // Laptop: Pfeiltasten / WASD
    const tasten = {}; const t = () => { const x = (tasten.d || tasten.arrowright ? 1 : 0) - (tasten.a || tasten.arrowleft ? 1 : 0), y = (tasten.s || tasten.arrowdown ? 1 : 0) - (tasten.w || tasten.arrowup ? 1 : 0); if (x || y) { joy.an = true; const s = tasten.shift ? 1 : .8; joy.x = x * s / Math.hypot(x, y); joy.y = y * s / Math.hypot(x, y); } else if (joy.an && id === null) weg(); };
    addEventListener('keydown', e => { if (Z.ansicht !== 'bewegen') return; tasten[e.key.toLowerCase()] = true; t(); }); addEventListener('keyup', e => { delete tasten[e.key.toLowerCase()]; t(); });
  }
  function zoom(f) {
    const d = dreh[Z.ansicht]; if (!d.r) return;
    d.r = Math.max(Z.ansicht === 'umziehen' ? .55 : 1.8, Math.min(Z.ansicht === 'umziehen' ? 3.9 : 9, d.r * f));
    if (Z.ansicht === 'umziehen') d.ziel = .93 + .72 * Math.max(0, Math.min(1, (3.2 - d.r) / 2.4));
  }
  // Teil antippen → passender Reiter
  function antippen(x, y) {
    // Eigenes Treffen: die bewegten Eckpunkte auf den Bildschirm rechnen, der vorderste nahe am Finger zählt
    const g = FIGUR.netze()[FIGUR.stufe], v = new THREE.Vector3(), w = new THREE.Vector3();
    FIGUR.objekt.updateMatrixWorld(true); C.updateMatrixWorld();
    let t = null, beste = Infinity;
    for (const m of g.children) {
      if (m.name === 'augen') continue;
      const geo = m.geometry, pos = geo.attributes.position, teiler = geo.attributes.skinWeight.normalized ? 255 : 1;
      for (const i of geo.index.array) {
        v.fromBufferAttribute(pos, i); m.boneTransform(i, v); v.divideScalar(teiler).applyMatrix4(m.matrixWorld); w.copy(v).project(C);
        if (Math.hypot((w.x + 1) / 2 * innerWidth - x, (1 - w.y) / 2 * innerHeight - y) > 16 || w.z >= beste) continue;
        beste = w.z; t = { m, i, y: v.y };
      }
    }
    if (!t) return;
    const geo = t.m.geometry; let art = geo.userData.arten[geo.userData.teil[t.i]];
    const ziel = { haut: 'person', haar: 'person', bart: 'person', jacke: 'jacke', hose: 'hose', hand: 'hand', schuh: 'schuh', kopf: 'kopf', netz: 'kopf', rucksack: 'dazu', fernglas: 'dazu' }[art];
    if (art === 'haut' && t.y - FIGUR.objekt.position.y < 1.2) { Z.reiter = 'hand'; } else Z.reiter = ziel || 'saetze';
    zeichneUI(); const a = FIGUR.auswahl; melde(W.teile[Z.reiter] ? W.teile[Z.reiter][a[Z.reiter]].name : REITER.find(r => r[0] === Z.reiter)[1]);
  }

  async function start() {
    R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(innerWidth, innerHeight);
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
    $('#game').appendChild(R.domElement);
    C = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .02, 120);
    blick = FIGUR_WELT.wildblick(R);
    addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); });
    auswahl = laden();
    await FIGUR.bauen(auswahl);
    einrichten(); zeichneUI(); steuern();
    FIGUR_WELT.gewehr(B.waffe).then(g => (B.gewehr = g)).catch(e => { console.error(e); melde('Gewehr konnte nicht geladen werden'); });
    $('#lade').style.display = 'none'; Z.fertig = true;
    requestAnimationFrame(lauf);
  }
  start().catch(e => { console.error(e); $('#lade').textContent = 'Fehler beim Laden: ' + e.message; });
  return Object.assign(Z, { schritt, bild, oeffne: ansicht, bewegung, anziehen, dreh, zeichneUI, renderer: () => R, kamera: () => C, szenen: () => szenen, wetter, einrichten });
})();
