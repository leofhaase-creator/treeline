// Vorher: python3 -m http.server 8765 -d leopold-os
const { chromium } = require('playwright');
require('fs').mkdirSync(process.env.AUS || '/tmp/leopold-os', { recursive: true });
const S = process.env.AUS || '/tmp/leopold-os';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const sizes = { quer:[1180,820], hoch:[820,1180], handy:[390,844] };
  const arg = process.argv.slice(2);
  for (const [n,[w,h]] of Object.entries(sizes)) {
    if (arg.length && !arg.includes(n)) continue;
    const p = await b.newPage({ viewport:{width:w,height:h}, hasTouch:true, deviceScaleFactor:1 });
    p.on('console', m => { if (m.type()==='error'||m.type()==='warning') console.log(n, m.type(), m.text()); });
    p.on('pageerror', e => console.log(n,'PAGEERROR',e.message));
    await p.goto('http://127.0.0.1:8765/'); await p.waitForTimeout(5000);
    await p.screenshot({ path:`${S}/${n}-1.png` });
    await p.evaluate(() => leopold.gedaechtnis.fokus(0)); await p.waitForTimeout(3500);
    await p.screenshot({ path:`${S}/${n}-2.png` });
    await p.evaluate(() => leopold.gedaechtnis.zeige(3)); await p.waitForTimeout(3000);
    await p.screenshot({ path:`${S}/${n}-3.png` });
    await p.evaluate(() => { document.querySelector('[data-seite=orbit]').click(); }); await p.waitForTimeout(1200);
    await p.screenshot({ path:`${S}/${n}-4.png` });
    await p.evaluate(() => { document.querySelector('[data-ansicht=tafel]').click(); }); await p.waitForTimeout(800);
    await p.screenshot({ path:`${S}/${n}-5.png` });
    await p.close();
  }
  await b.close();
})();
