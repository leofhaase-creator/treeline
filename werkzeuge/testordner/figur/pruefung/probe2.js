const start = require('./start.js'), aus = process.env.BILD || '.';
(async () => {
  const { b, p, fehler, zeit } = await start(1180, 820);
  await p.evaluate(() => { FIGUR_SEITE.halt = true; });
  const bild = async (n, s) => { await zeit(s == null ? 1 : s); await p.screenshot({ path: aus + '/' + n + '.png' }); };
  await bild('s_umziehen');
  await p.evaluate(() => FIGUR_SEITE.oeffne('bewegen')); await p.waitForTimeout(1500);
  for (const n of ['stehen', 'gehen', 'laufen', 'schleichen', 'hocken', 'knien', 'sitzen', 'leiter', 'fahren', 'geschultert', 'anschlag', 'fernglas', 'handy']) {
    await p.evaluate(n => { FIGUR_SEITE.bewegung(n); FIGUR_SEITE.dreh.bewegen.a = 2.2; FIGUR_SEITE.dreh.bewegen.r = 3; }, n); await zeit(.6); await p.waitForTimeout(n === 'fahren' ? 1500 : 30); await bild('b_' + n, 1.13);
  }
  await p.evaluate(() => FIGUR_SEITE.oeffne('sicht')); await p.waitForTimeout(800); await bild('s_sicht');
  await p.evaluate(() => FIGUR_SEITE.oeffne('draussen')); await p.waitForTimeout(2000); await bild('s_quad');
  console.log('Fehler', fehler.slice(0, 5)); await b.close();
})();
