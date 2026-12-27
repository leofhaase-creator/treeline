// Gemeinsamer Start: Testseite öffnen, Schleife anhalten, Fehler sammeln. URL über FIGUR_URL.
const { chromium } = require('playwright');
module.exports = async (breite = 1180, hoehe = 820, opt = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext(Object.assign({ viewport: { width: breite, height: hoehe } }, opt)), p = await c.newPage(), fehler = [];
  p.on('console', m => { if (m.type() === 'error') fehler.push(m.text().slice(0, 500)); }); p.on('pageerror', e => fehler.push('Seite: ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('response', r => { if (r.status() >= 400) fehler.push(r.status() + ' ' + r.url()); });
  await p.goto(process.env.FIGUR_URL || 'http://localhost:8123/test/figur/');
  await p.waitForFunction(() => typeof FIGUR_SEITE !== 'undefined' && FIGUR_SEITE.fertig && FIGUR_BEWEGEN.griffe && FIGUR_BEWEGEN.gewehr, null, { timeout: 60000 }).catch(e => { console.log('Start fehlgeschlagen', fehler); throw e; });
  await p.evaluate(() => { FIGUR_SEITE.halt = true; });
  // n Sekunden simulieren, dann ein Bild zeichnen
  const zeit = (s, dt = 1 / 30) => p.evaluate(([s, dt]) => { for (let i = 0; i < Math.round(s / dt); i++) FIGUR_SEITE.schritt(dt); FIGUR_SEITE.bild(); }, [s, dt]);
  return { b, p, c, fehler, zeit };
};
