// Eigene Messungen: Dreiecke (schlimmste Kombination), Dateigröße, CPU bei 4-fach gebremst, Knöpfe, Neuladen, Fußrutschen, Konsole.
// Aufruf: node messen.js [leistung|knoepfe|fuss|neu]   (ohne Angabe: alles)
const start = require('./start.js'), fs = require('fs'), path = require('path');
const nur = process.argv[2], will = n => !nur || nur === n;
const groesse = d => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? groesse(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);

(async () => {
  console.log('Dateien test/figur:', (groesse(path.join(__dirname, '../../../../test/figur')) / 1e6).toFixed(2), 'MB');
  if (will('leistung')) {
    const { b, p, c, fehler } = await start();
    const erg = await p.evaluate(async () => {
      const W = FIGUR_WERTE, out = {};
      for (const g of ['m', 'f']) {
        const max = { geschlecht: g, gesicht: 0, haut: 0, haar: 1, bart: 2, kopf: 'filzhut', jacke: 'loden', hose: 'loden', hand: 'ohne', schuh: 'leder', rucksack: true, fernglas: true };
        for (const feld of ['jacke', 'hose', 'hand', 'schuh', 'kopf', 'haar', 'bart']) {
          let bester = null, n = -1;
          for (const w of feld === 'haar' ? [1, 2, 3] : feld === 'bart' ? [0, 2, 3] : Object.keys(W.teile[feld])) { await FIGUR.bauen(Object.assign({}, max, { [feld]: w })); if (FIGUR.dreiecke[0] > n) { n = FIGUR.dreiecke[0]; bester = w; } }
          max[feld] = bester;
        }
        await FIGUR.bauen(max);
        out[g] = { kombi: max, dreiecke: FIGUR.dreiecke.slice(), aufrufeJeStufe: FIGUR.netze().map(x => x.children.length) };
      }
      return out;
    });
    console.log('Schlimmste Kombination', JSON.stringify(erg));
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const zeit = await p.evaluate(() => {
      const med = a => a.sort((x, y) => x - y)[a.length >> 1], out = {};
      FIGUR_SEITE.oeffne('bewegen'); FIGUR.bewegung('gehen');
      let t = []; for (let i = 0; i < 90; i++) { const a = performance.now(); FIGUR.update(1 / 30, FIGUR_SEITE.kamera()); t.push(performance.now() - a); }
      out.figurRechnenMs = +med(t).toFixed(2);
      t = []; for (let i = 0; i < 20; i++) { const a = performance.now(); FIGUR_SEITE.schritt(1 / 30); FIGUR_SEITE.bild(); FIGUR_SEITE.renderer().getContext().finish(); t.push(performance.now() - a); }
      out.ganzesBildOhneGrafikkarteMs = +med(t).toFixed(0);
      const R = FIGUR_SEITE.renderer(); out.szeneAufrufe = R.info.render.calls; out.szeneDreiecke = R.info.render.triangles;
      return out;
    });
    console.log('4-fach gebremst', JSON.stringify(zeit), 'Fehler', fehler);
    await b.close();
  }
  if (will('knoepfe')) {
    for (const [w, h, name] of [[1180, 820, 'iPad'], [844, 390, 'Handy'], [1920, 1080, 'PC']]) {
      const { b, p, fehler } = await start(w, h, { hasTouch: true });
      const erg = await p.evaluate(async () => {
        const probleme = [], seh = e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed';
        const pruefe = wo => {
          const l = [...document.querySelectorAll('button,#joy,#werte')].filter(e => seh(e) && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0);
          const inhalt = document.querySelector('#inhalt').getBoundingClientRect();
          const r = l.map(e => { let q = e.getBoundingClientRect(); if (e.closest('#inhalt')) q = { left: q.left, right: q.right, top: Math.max(q.top, inhalt.top), bottom: Math.min(q.bottom, inhalt.bottom), width: q.width, height: q.height }; return { e, q }; }).filter(x => x.q.bottom > x.q.top);
          for (const { e, q } of r) { const n = (e.textContent || e.id).slice(0, 20); if (e.id !== 'werte' && (q.width < 43.5 || q.height < 43.5)) probleme.push(wo + ' klein ' + n + ' ' + q.width.toFixed(0) + 'x' + q.height.toFixed(0)); if (q.left < -1 || q.right > innerWidth + 1 || (!e.closest('#inhalt') && (q.top < -1 || e.getBoundingClientRect().bottom > innerHeight + 1))) probleme.push(wo + ' außerhalb ' + n); }
          for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const A = r[i], B = r[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue; const x = Math.min(A.q.right, B.q.right) - Math.max(A.q.left, B.q.left), y = Math.min(A.q.bottom, B.q.bottom) - Math.max(A.q.top, B.q.top); if (x > 1 && y > 1) probleme.push(wo + ' überlappt ' + (A.e.textContent || A.e.id).slice(0, 14) + ' / ' + (B.e.textContent || B.e.id).slice(0, 14)); }
        };
        for (const a of ['umziehen', 'bewegen', 'sicht', 'draussen']) {
          FIGUR_SEITE.oeffne(a); FIGUR_SEITE.zeichneUI();
          if (a === 'umziehen') { for (let i = 0; i < 8; i++) { document.querySelectorAll('#reiter button')[i].click(); pruefe(a + '/' + i); } }
          else pruefe(a);
          if (a === 'draussen') { [...document.querySelectorAll('#oben button')][1].click(); pruefe(a + '/foto'); }
        }
        return probleme;
      });
      console.log('Knöpfe', name, w + '×' + h, erg.length ? [...new Set(erg)].slice(0, 20) : 'ok', 'Fehler', fehler);
      await b.close();
    }
  }
  if (will('neu')) {
    const { b, p, fehler } = await start();
    await p.evaluate(() => FIGUR_SEITE.anziehen('satz:winter'));
    await p.evaluate(() => FIGUR_SEITE.anziehen({ geschlecht: 'f', haar: 3 }));
    const vor = await p.evaluate(() => JSON.stringify(FIGUR.auswahl));
    await p.reload(); await p.waitForFunction(() => typeof FIGUR_SEITE !== 'undefined' && FIGUR_SEITE.fertig, null, { timeout: 60000 });
    console.log('Auswahl nach Neuladen gleich:', vor === await p.evaluate(() => JSON.stringify(FIGUR.auswahl)), 'Fehler', fehler);
    await b.close();
  }
  if (will('fuss')) {
    const { b, p, fehler } = await start();
    const erg = await p.evaluate(() => {
      FIGUR_SEITE.oeffne('bewegen');
      const s = FIGUR_SEITE.szenen().bewegen, o = FIGUR.objekt, v = new THREE.Vector3(), out = [];
      let hang = null, m = 0; for (let x = -13; x <= 13; x += .5) for (let z = -13; z <= 13; z += .5) { const g = Math.hypot(s.hoehe(x + .2, z) - s.hoehe(x - .2, z), s.hoehe(x, z + .2) - s.hoehe(x, z - .2)) / .4; if (g > m) { m = g; hang = [x, z]; } }
      for (const [ort, wo] of [['eben', [0, 0]], ['Hang ' + (Math.atan(m) * 57.3).toFixed(0) + '°', hang]]) for (const bew of ['stehen', 'gehen', 'laufen', 'schleichen']) {
        o.position.set(wo[0], s.hoehe(wo[0], wo[1]), wo[1]); o.rotation.y = 0; FIGUR.bewegung(bew);
        // wie in der Testseite im Kreis laufen (die Seite selbst steht während der Messung still)
        const weiter = () => { const v = FIGUR_BEWEGEN.TEMPO[bew] || 0; if (v) { o.rotation.y += v / (bew === 'laufen' ? 4.5 : 2.6) / 60; o.position.x += Math.sin(o.rotation.y) * v / 60; o.position.z += Math.cos(o.rotation.y) * v / 60; } FIGUR_SEITE.schritt(1 / 60); };
        for (let i = 0; i < 90; i++) weiter();
        const spur = { L: [], R: [] };
        for (let i = 0; i < 300; i++) { weiter(); o.updateMatrixWorld(true); for (const s2 of ['L', 'R']) { FIGUR.ki.map[s2 + '_fuss'].bone.getWorldPosition(v); spur[s2].push([v.x, v.y - s.hoehe(v.x, v.z), v.z]); } }
        let rutsch = [], tief = 9;
        for (const l of Object.values(spur)) { const min = Math.min(...l.map(q => q[1])); tief = Math.min(tief, min); let a = null, max = 0, n = 0; for (const q of l.concat([[0, 9, 0]])) { if (q[1] < min + .008) { if (!a) { a = q; max = 0; n = 0; } max = Math.max(max, Math.hypot(q[0] - a[0], q[2] - a[2])); n++; } else { if (a && n > 4) rutsch.push(max); a = null; } } }
        rutsch.sort((x, y) => x - y);
        out.push(ort + ' ' + bew + ': Standphasen ' + rutsch.length + ', Rutschen Mitte ' + ((rutsch[rutsch.length >> 1] || 0) * 1000).toFixed(0) + ' mm, größtes ' + ((rutsch[rutsch.length - 1] || 0) * 1000).toFixed(0) + ' mm, Knöchel tiefstens ' + (tief * 100).toFixed(1) + ' cm über Boden');
      }
      return out;
    });
    console.log(erg.join('\n'), '\nFehler', fehler);
    await b.close();
  }
})();
