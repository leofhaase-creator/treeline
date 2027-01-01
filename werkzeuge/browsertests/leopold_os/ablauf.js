// Echte Abläufe: Ziehen, Zwei Finger, Antippen, Suche, Frag mich, Tafel, Liste, Ring, reduzierte Bewegung, Kontextverlust, Hintergrund.
// Vorher: python3 -m http.server 8765 -d leopold-os
const { chromium } = require('playwright');
require('fs').mkdirSync(process.env.AUS || '/tmp/leopold-os', { recursive: true });
const S = process.env.AUS || '/tmp/leopold-os';
const warte = (p, ms) => p.waitForTimeout(ms);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const fehler = [];
  const neu = async (w, h, extra = {}) => {
    const c = await b.newContext({ viewport:{width:w,height:h}, hasTouch:true, ...extra });
    const p = await c.newPage();
    p.on('console', m => { if (m.type()==='error' || (m.type()==='warning' && !/ReadPixels/.test(m.text()))) fehler.push(m.text()); });
    p.on('pageerror', e => fehler.push(e.message));
    await p.goto('http://127.0.0.1:8765/'); await warte(p, 5000);
    return p;
  };
  let p = await neu(1180, 820);
  const z = () => p.evaluate(() => leopold.gedaechtnis.zustand());
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x,y],i) => ({x,y,id:i})) });
  const box = await p.locator('#scheibe').boundingBox();
  const mx = box.x + box.width/2, my = box.y + box.height/2;
  let a = await z();
  await touch('touchStart', [[mx+200,my+60]]); for (let i=1;i<=6;i++) { await touch('touchMove', [[mx+200-i*25,my+60+i*8]]); await warte(p,60); } await touch('touchEnd', []);
  await warte(p, 600); let n = await z();
  console.log('Ziehen dreht/kippt', a.yaw.toFixed(2),'->',n.yaw.toFixed(2), a.el.toFixed(2),'->',n.el.toFixed(2));
  a = n;
  await touch('touchStart', [[mx-40,my],[mx+40,my]]); for (let i=1;i<=6;i++) { await touch('touchMove', [[mx-40-i*15,my+i*6],[mx+40+i*15,my+i*6]]); await warte(p,60); } await touch('touchEnd', []);
  await warte(p, 500); n = await z();
  console.log('Zwei Finger: Zoom', a.zoom,'->',n.zoom, 'Versatz', n.x.toFixed(1), n.z.toFixed(1));
  await p.tap('#b-uebersicht'); await warte(p, 2000);
  console.log('Übersicht', (await z()).zoom);
  // Punkt mit dem Finger antippen: erst Insel, dann Eintrag
  const tippe = async id => { const [x,y] = await p.evaluate(id => leopold.gedaechtnis.lage(id), id); await p.touchscreen.tap(box.x+x, box.y+y); };
  const id = await p.evaluate(() => leopold.daten.inseln.find(i => i.id==='schule').eintraege[5].id);
  await tippe(id); await warte(p, 2500); console.log('nach 1. Tipp', await p.textContent('#inselname'), (await z()).wahl);
  await tippe(id); await warte(p, 2000); console.log('nach 2. Tipp Wahl', (await z()).wahl, 'Karte:', await p.textContent('#karte h2'));
  await p.tap('#b-vor'); await warte(p, 2000); console.log('weiter', await p.textContent('#inselname'), 'Karte zu:', await p.locator('#karte').isHidden());
  await p.tap('#b-uebersicht'); await warte(p, 1500);
  await p.fill('#suchfeld', 'Nebel'); await warte(p, 2000);
  console.log('Suche', await p.textContent('#treffer')); await p.screenshot({ path: S+'/a-suche.png' });
  await p.tap('[data-d=liste]'); await warte(p, 800);
  console.log('Liste Zeilen', await p.locator('#liste .eintrag').count()); await p.screenshot({ path: S+'/a-liste.png' });
  await p.tap('[data-d=karte]'); await p.fill('#suchfeld', ''); await warte(p, 1200);
  await p.tap('#kern'); await warte(p, 600); await p.screenshot({ path: S+'/a-frag.png' });
  await p.fill('#fragefeld', 'gibtesnicht'); await p.press('#fragefeld', 'Enter'); await warte(p, 300); console.log('Frag leer:', await p.textContent('#antwort'));
  await p.fill('#fragefeld', 'Gedichtanalyse'); await p.press('#fragefeld', 'Enter'); await warte(p, 2500); console.log('Frag Treffer:', await p.textContent('#karte h2'), await p.textContent('#inselname'));
  // Tafel ziehen und neu laden
  await p.tap('[data-ansicht=tafel]'); await warte(p, 600);
  const griff = await p.locator('.spalte[data-s=offen] .griff').first().boundingBox();
  const ziel = await p.locator('.spalte[data-s=fertig] .stapel').boundingBox();
  const wer = await p.locator('.spalte[data-s=offen] .zettel').first().getAttribute('data-id');
  const s = [griff.x+22, griff.y+22], e = [ziel.x+ziel.width/2, ziel.y+ziel.height-30];
  await touch('touchStart', [s]); for (let i=1;i<=8;i++) await touch('touchMove', [[s[0]+(e[0]-s[0])*i/8, s[1]+(e[1]-s[1])*i/8]]);
  await warte(p,200); await p.screenshot({ path: S+'/a-zug.png' }); await touch('touchEnd', []); await warte(p, 400);
  await p.reload(); await warte(p, 3000); await p.tap('[data-ansicht=tafel]'); await warte(p, 500);
  console.log('Tafel nach Neuladen', wer, 'in', await p.locator(`[data-id=${wer}]`).evaluate(k => k.closest('.spalte').dataset.s));
  // Orbit: Kugel, Ring, Symbol
  await p.tap('[data-seite=orbit]'); await warte(p, 800);
  await p.tap('#v-orbit g[data-b=schule] circle.ball'); await warte(p, 600); await p.screenshot({ path: S+'/a-bereich.png' });
  await p.tap('[data-k=ring]'); await warte(p, 1200); await p.screenshot({ path: S+'/a-ring.png' });
  await p.locator('#v-orbit g[data-t="3"]').dispatchEvent('click'); console.log('Ring-Symbol:', await p.locator('[data-info] text').first().textContent());
  for (const seite of ['aufgaben','ideen','einstellungen']) { await p.tap(`[data-seite=${seite}]`); await warte(p, 500); await p.screenshot({ path: `${S}/a-${seite}.png` }); }
  // Hintergründe
  for (const id of ['stadt','jagd','sturm','nacht']) {
    await p.tap('[data-seite=einstellungen]'); await p.tap(`[data-bg=${id}]`); await p.tap('[data-seite=uebersicht]'); await warte(p, 2500);
    await p.screenshot({ path: `${S}/bg-${id}.png` });
  }
  // Im Hintergrund anhalten
  await p.evaluate(() => { Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); });
  console.log('versteckt läuft:', await p.evaluate(() => leopold.gedaechtnis.laeuft));
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  console.log('sichtbar läuft:', await p.evaluate(() => leopold.gedaechtnis.laeuft));
  await p.evaluate(() => { window.verlust = document.querySelector('#scheibe').getContext('webgl2').getExtension('WEBGL_lose_context'); verlust.loseContext(); }); await warte(p, 500);
  console.log('Verlust:', await p.textContent('#treffer'), await p.evaluate(() => leopold.gedaechtnis.laeuft));
  await p.evaluate(() => verlust.restoreContext()); await warte(p, 2000);
  console.log('zurück läuft:', await p.evaluate(() => leopold.gedaechtnis.laeuft)); await p.screenshot({ path: S+'/a-zurueck.png' });
  await p.context().close();
  p = await neu(390, 844, { reducedMotion: 'reduce' });
  const r1 = await p.evaluate(() => leopold.gedaechtnis.zustand().yaw); await warte(p, 5000);
  console.log('Ruhe: Drehung', r1, await p.evaluate(() => leopold.gedaechtnis.zustand().yaw));
  await p.evaluate(() => leopold.gedaechtnis.fokus(2)); await warte(p, 400); console.log('Ruhe: Fokus sofort', await p.evaluate(() => leopold.gedaechtnis.zustand().zoom)); await p.screenshot({ path: S+'/r-fokus.png' });
  // Antippflächen
  await p.tap('[data-ansicht=orbit]'); await warte(p, 500); await p.tap('#v-orbit .legende [data-b=junior]'); await warte(p, 500); await p.screenshot({ path: S+'/r-bereich.png' });
  await p.tap('[data-k=ring]'); await warte(p, 500); await p.screenshot({ path: S+'/r-ring.png' });
  console.log('kleine Knöpfe:', await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.classList.contains('schild')).map(b => [b.textContent.trim().slice(0,20), b.getBoundingClientRect()]).filter(([t,r]) => r.width && (r.width < 43.5 || r.height < 43.5)).map(([t,r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)));
  console.log('FEHLER:', fehler.length ? fehler : 'keine');
  await b.close();
})();
