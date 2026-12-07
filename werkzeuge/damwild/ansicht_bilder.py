# Bilder der Damwild-Ansicht: python3 ansicht_bilder.py OUTDIR
import sys,asyncio,os
from pw import session
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
WAIT="window.READY&&DW.queue()==0&&document.getElementById('build').style.display=='none'"
SHOTS=[('uebersicht',''),
 ('kapital_stueck','DW.select(8)'),('kapital_schaufel',"DW.setView('schaufel')"),('kapital_glas',"DW.setView('glas')"),
 ('kapital_messwerte',"DW.setView('stueck');document.getElementById('messB').click()"),
 ('knieper','DW.select(4)'),('knieper_schaufel',"DW.setView('schaufel')"),('spiesser','DW.select(3)'),('alttier',"DW.select(2)"),('kalb_glas',"DW.select(0);DW.setView('glas')"),
 ('gering_schaufel',"DW.select(5);DW.setView('schaufel')"),('stark_seite',"DW.setView('stueck');DW.select(7);DW.orb.yaw=1.2;DW.updCam()"),
 ('dunkler',"DW.select(null);DW.setFell('dunkler')"),('schwarz',"DW.setFell('schwarz')"),('schwarz_alttier',"DW.select(2)"),
 ('rothirsch',"DW.setFell('normal');DW.select(9)"),('gewuerfelt',"DW.select(null);DW.roll()")]
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
async def f(pg):
    await pg.goto('http://tl.test/test-damwild/',timeout=180000);await pg.wait_for_function(WAIT,timeout=900000,polling=500)
    for n,js in SHOTS:
        if js:await pg.evaluate(js+';0')
        await pg.wait_for_timeout(300);await pg.wait_for_function(WAIT,timeout=900000,polling=500);await pg.wait_for_timeout(500)
        if only and n not in only:continue
        await pg.screenshot(path=f'{OUT}/{n}.png');print('Bild',n,flush=True)
asyncio.run(session(f))
