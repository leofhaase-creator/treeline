# Knöpfe der Schaufel-Seite durchklicken (wie mit dem Finger): Bilder + Konsole. python3 schaufel_knoepfe.py OUTDIR
import sys,asyncio,os
from pw import session
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
STEPS=[('start',''),('farbe2',"$('f1')"),('farbe3',"$('f2')"),('farbe1',"$('f0')"),('ansatz_aus',"$('ans')"),('ansatz_an',"$('ans')"),
 ('links',"$('sL')"),('rechts',"$('sR')"),('beide',"$('sB')"),('rotwild',"$('rw')"),('runde1',"$('r1')"),('wuerfel',"$('roll')"),
 ('rotwild_aus',"$('rw')"),('runde1_aus',"$('r1')"),('wertung',"$('rowsB')"),('spiesser',"document.querySelectorAll('.st')[0]"),('knieper',"document.querySelectorAll('.st')[1]"),('gering',"document.querySelectorAll('.st')[2]")]
async def f(pg):
    await pg.goto('http://tl.test/test-damwild/schaufeln.html',timeout=180000);await pg.wait_for_function('window.READY',timeout=600000,polling=500)
    await pg.evaluate("window.$=id=>document.getElementById(id)")
    for n,el in STEPS:
        if el:
            box=await pg.evaluate(f"(()=>{{const e={el};const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
            await pg.touchscreen.tap(box[0],box[1]);await pg.wait_for_timeout(1500)
        await pg.wait_for_function('SF.rendered()',timeout=120000);await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/{n}.png');print('Bild',n,flush=True)
    # Finger: drehen und zoomen (Touch-Ereignisse über CDP)
    cdp=await pg.context.new_cdp_session(pg)
    async def touch(t,pts):await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    y0=await pg.evaluate('SF.orb.yaw');await touch('touchStart',[(590,330)])
    for k in range(10):await touch('touchMove',[(590+k*15,330)])
    await touch('touchEnd',[]);await pg.wait_for_timeout(300);print('drehen: yaw',y0,'→',await pg.evaluate('SF.orb.yaw'))
    d0=await pg.evaluate('SF.orb.dist');await touch('touchStart',[(540,330),(640,330)])
    for k in range(10):await touch('touchMove',[(540-k*12,330),(640+k*12,330)])
    await touch('touchEnd',[]);await pg.wait_for_timeout(300);print('zoomen: Abstand',round(d0),'→',round(await pg.evaluate('SF.orb.dist')))
    await pg.wait_for_function('SF.rendered()',timeout=60000);await pg.screenshot(path=f'{OUT}/gezoomt.png')
asyncio.run(session(f))
