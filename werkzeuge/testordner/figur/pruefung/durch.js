// Durchstoß-Prüfung: jede Schicht in einer Farbe (ohne Licht). Sichtbare Punkte der INNEREN Schicht, die mitten in
// der äußeren liegen (rundum von außen umgeben), zählen als durchgestoßen.  node durch.js
const start = require('./start.js'), aus = process.env.BILD;
(async () => {
  const { b, p, fehler } = await start(600, 760);
  const erg = await p.evaluate(async (bilderWollen) => {
    const S = FIGUR_SEITE, F = FIGUR, B = FIGUR_BEWEGEN, R = S.renderer();
    S.oeffne('bewegen');
    const flach = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff].map(c => c);
    // Farbe je Teil: Haut 1, Jacke 2, Hose 3, Schuh 4, Hand 5, Kopf 6, Haar 7, Rest 8
    const nr = { haut: 1, jacke: 2, hose: 3, schuh: 4, hand: 5, kopf: 6, haar: 7, bart: 7, rucksack: 8, fernglas: 8, netz: 8 };
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, skinning: true, side: THREE.DoubleSide, toneMapped: false });
    const rt = new THREE.WebGLRenderTarget(600, 760), px = new Uint8Array(600 * 760 * 4), szene = new THREE.Scene(), C = new THREE.PerspectiveCamera(32, 600 / 760, .1, 30);
    const saetze = [['loden', 'loden', 'leder', 'ohne', 'm'], ['wolle', 'jeans', 'gummi', 'leder', 'm'], ['regen', 'regen', 'gummi', 'winter', 'f'], ['tarn', 'tarn', 'winter', 'leder', 'm'], ['warn', 'jeans', 'leder', 'winter', 'f'], ['wolle', 'loden', 'winter', 'ohne', 'f']];
    const beweg = ['stehen', 'gehen', 'laufen', 'schleichen', 'hocken', 'knien', 'sitzen', 'leiter', 'fahren', 'anschlag', 'fernglas', 'geschultert'];
    const aus = [];
    for (const [jacke, hose, schuh, hand, geschlecht] of saetze) {
      await F.anziehen({ jacke, hose, schuh, hand, geschlecht, kopf: 'ohne', rucksack: false, fernglas: false });
      F.setzeStufe(0);
      for (const bw of beweg) {
        const o = F.objekt; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); B.boden = () => 0; B.setze(bw, true); B.phaseSetzen(.13);
        for (const ph of /gehen|laufen|schleichen/.test(bw) ? [.1, .35, .62, .85] : [.1]) {
          B.phaseSetzen(ph); for (let i = 0; i < 12; i++) { F.update(.06, null); }
          o.updateMatrixWorld(true);
          const netze = F.netze()[0].children, sichern = [];
          for (const m of netze) {
            const g = m.geometry; if (m.name === 'augen') { sichern.push([m, m.visible]); m.visible = false; continue; }
            if (!g.attributes.color) { const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < g.attributes.position.count; i++) c[i * 3] = nr[g.userData.arten[g.userData.teil[i]]] * 20 / 255; g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
            sichern.push([m, m.material]); m.material = mat;
          }
          const eltern = o.parent; szene.add(o);
          for (const [ai, a] of [0, 1.57, 3.14, -1.57].entries()) {
            C.position.set(Math.sin(a) * 3.6, 1.25, Math.cos(a) * 3.6); C.lookAt(0, .85, 0);
            const enc = R.outputEncoding; R.outputEncoding = THREE.LinearEncoding; R.info.reset(); R.setRenderTarget(rt); R.setClearColor(0x000000, 1); R.clear(); R.render(szene, C); R.readRenderTargetPixels(rt, 0, 0, 600, 760, px); R.setRenderTarget(null); R.outputEncoding = enc;
            const id = (x, y) => Math.round(px[(y * 600 + x) * 4] / 20);
            // innere Schicht sichtbar inmitten der äußeren: [innen, außen]
            let zahl = {};
            for (let y = 3; y < 757; y++) for (let x = 3; x < 597; x++) {
              const i = id(x, y); let aussen = null;
              if (i === 1) aussen = [2, 3, 4]; else if (i === 3) aussen = [2, 4]; else continue;
              const rund = [id(x - 3, y), id(x + 3, y), id(x, y - 3), id(x, y + 3)];
              for (const q of aussen) if (rund.filter(v => v === q).length >= 3) { const k = i + '>' + q; zahl[k] = (zahl[k] || 0) + 1; }
            }
            const s = Object.values(zahl).reduce((t, v) => t + v, 0);
            if (s > 0) aus.push({ satz: geschlecht + ' ' + jacke + '/' + hose + '/' + schuh, bw, ph, a: ai, s, zahl: JSON.stringify(zahl) });
          }
          for (const [m, w] of sichern) if (typeof w === 'boolean') m.visible = w; else m.material = w;
          eltern.add(o);
        }
      }
    }
    return { ansichten: saetze.length * (8 + 3 * 4 + 1) * 4, treffer: aus.sort((a, b) => b.s - a.s) };
  });
  console.log('Ansichten mit Treffern', erg.treffer.length, 'von', 6 * (9 + 3 * 4) * 4); console.log(erg.treffer.slice(0, 15).map(t => [t.satz, t.bw, t.ph, t.a, t.zahl].join(' ')).join('\n'));
  const jeArt = {}; for (const t of erg.treffer) jeArt[t.bw] = Math.max(jeArt[t.bw] || 0, t.s); console.log('größte Pixelzahl je Bewegung', JSON.stringify(jeArt));
  console.log('Fehler', fehler.slice(0, 3)); await b.close();
})();
