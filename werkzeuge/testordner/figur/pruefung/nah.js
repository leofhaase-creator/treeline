// Nahbilder für die Sichtprüfung: node nah.js '<Auswahl-JSON>' name  – Posen hocken, sitzen, schleichen, laufen, knien, anschlag
const start = require('./start.js'), aus = process.env.BILD || '.';
(async () => {
  const { b, p, fehler } = await start(600, 600);
  const posen = (process.argv[4] || 'hocken,sitzen,schleichen,laufen,knien,anschlag,leiter,fahren').split(',');
  await p.evaluate(async a => { document.querySelectorAll('#modus,#oben,#tun,#joy,#msg,#tafel,#werte').forEach(e => (e.style.visibility = 'hidden')); FIGUR_SEITE.oeffne('bewegen'); await FIGUR.anziehen(a); }, JSON.parse(process.argv[2]));
  for (const bw of posen) for (const [i, w, r, y, hz] of [[0, .6, 1.9, .85, .15], [1, 2.6, 1.9, .85, .15]]) {
    await p.evaluate(([bw, w, r, y]) => {
      const S = FIGUR_SEITE, o = FIGUR.objekt, B = FIGUR_BEWEGEN; B.boden = () => 0; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); B.setze(bw, true); B.phaseSetzen(.2); FIGUR.setzeStufe(0);
      for (let i = 0; i < 20; i++) { B.phaseSetzen(.2); FIGUR.update(.05, null); }
      const C = S.kamera(); C.clearViewOffset(); C.fov = 36; C.updateProjectionMatrix(); C.position.set(Math.sin(w) * r, y + .35, Math.cos(w) * r); C.lookAt(0, y - .05, 0); S.bild();
    }, [bw, w, r, bw === 'hocken' || bw === 'sitzen' || bw === 'knien' ? .65 : bw === 'anschlag' ? 1.25 : .85]);
    await p.screenshot({ path: `${aus}/n_${process.argv[3]}_${bw}_${i}.png` });
  }
  console.log('Fehler', fehler.slice(0, 3)); await b.close();
  const { execSync } = require('child_process');
  execSync(`cd ${aus} && python3 -c "
from PIL import Image
n=[f'n_${process.argv[3]}_{x}_{i}.png' for x in '${posen}'.split(',') for i in (0,1)]
W=Image.new('RGB',(4*600,((len(n)+3)//4)*600))
for k,x in enumerate(n): W.paste(Image.open(x),((k%4)*600,(k//4)*600))
W.save('nah_${process.argv[3]}.jpg',quality=85)
"`);
})();
