// node blick.js <Auftrag.json>  – Probe-Bilder. Auftrag: [{a:{Auswahl}, bilder:[[name,[cam],[ziel],fov]], b,h}]
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2])), aus = process.env.BILD || '.';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: jobs[0].b || 900, height: jobs[0].h || 900 } }), fehler = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') fehler.push(m.text().slice(0, 600)); }); p.on('pageerror', e => fehler.push(e.message + e.stack));
  await p.goto(process.env.URL0 || 'http://localhost:8123/werkzeuge/testordner/figur/pruefung/probe.html');
  await p.waitForTimeout(500); if (fehler.length) console.log(fehler.slice(0, 4)); for (const j of jobs) {
    console.log('Dreiecke', await p.evaluate(a => los(a), j.a));
    for (const [n, c, z, fov] of j.bilder) { const r = await p.evaluate(([c, z, fov]) => { const r = bild(c, z, fov); return [r.calls, r.triangles]; }, [c, z, fov]); await p.screenshot({ path: aus + '/' + n + '.png' }); console.log(n, 'Aufrufe', r[0], 'Dreiecke', r[1]); }
  }
  console.log('Fehler:', fehler.slice(0, 4)); await b.close();
})();
