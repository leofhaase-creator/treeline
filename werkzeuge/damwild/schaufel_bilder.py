# Bilder der Schaufel-Seite: python3 schaufel_bilder.py OUTDIR [stufen=0,1,..] [ansichten=vorn,seite,…] [extra-JS je Bild]
import sys,asyncio,os
from pw import session
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
ST=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '0,1,2,3,4,5,6').split(',')]
AN=(sys.argv[3] if len(sys.argv)>3 else 'vorn,seite').split(',')
EX=sys.argv[4] if len(sys.argv)>4 else ''
VIEWS={'vorn':(0,.1),'seite':(1.5708,.1),'schraeg':(.7,.25),'hinten':(3.14,.15),'oben':(.4,1.2),'innen':(-1.3,.15)}
async def f(pg):
    await pg.goto('http://tl.test/test-damwild/schaufeln.html',timeout=180000);await pg.wait_for_function('window.READY',timeout=600000,polling=500)
    for t in ST:
        await pg.evaluate(f'SF.sel({t})');await pg.wait_for_timeout(300)
        if EX:await pg.evaluate(EX)
        for a in AN:
            if a.startswith('js:'):continue
            y,p=VIEWS[a];await pg.evaluate(f'SF.frame();SF.view({y},{p})');await pg.wait_for_timeout(250)
            await pg.wait_for_function('SF.rendered()',timeout=60000);await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'{OUT}/s{t}_{a}.png');print('Bild',t,a,flush=True)
asyncio.run(session(f))
