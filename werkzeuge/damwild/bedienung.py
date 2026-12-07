import asyncio,sys
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pw import session
async def f(pg):
    await pg.goto('http://tl.test/test-damwild/',timeout=180000);await pg.wait_for_function("window.READY&&DW.queue()==0",timeout=900000,polling=500)
    # Bildschirmlage des Knieper (Index 4) und echtes Antippen per Touch
    xy=await pg.evaluate("(()=>{const it=DW.ITEMS[4];const v=it.proxy.position.clone().project(DW.cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()")
    print('Knieper auf dem Bildschirm',xy)
    cdp=await pg.context.new_cdp_session(pg)
    for t in ['touchStart','touchEnd']:
        await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':xy[0],'y':xy[1]}] if t=='touchStart' else []})
    await pg.wait_for_timeout(1500)
    print('gewählt',await pg.evaluate("DW.ST.sel+' '+DW.ST.mode"))
    # Wischen = drehen
    y0=await pg.evaluate("DW.orb.yaw")
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':600,'y':300}]})
    for k in range(1,8):await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':600+k*20,'y':300}]})
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    print('Drehen: yaw',y0,'->',await pg.evaluate("DW.orb.yaw"))
    d0=await pg.evaluate("DW.orb.dist")
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':500,'y':300,'id':1},{'x':700,'y':300,'id':2}]})
    for k in range(1,6):await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':500-k*15,'y':300,'id':1},{'x':700+k*15,'y':300,'id':2}]})
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    print('Zoom: dist',d0,'->',await pg.evaluate("DW.orb.dist"))
    await pg.wait_for_timeout(800);await pg.screenshot(path='/tmp/b/tap.png')
    # Knöpfe antippen
    for b in ['mS','mG','mA','rh','fD','fN']:
        bb=await pg.evaluate(f"(()=>{{const r=document.getElementById('{b}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':bb[0],'y':bb[1]}]});await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        await pg.wait_for_timeout(700);print('Knopf',b,'→',await pg.evaluate("DW.ST.view+' '+DW.ST.fell+' rh='+DW.ST.rh"))
    # Überlappung prüfen: Knöpfe der Leiste, Fenster links/rechts
    print(await pg.evaluate("""(()=>{const R=e=>e.getBoundingClientRect(),bad=[];const bs=[...document.querySelectorAll('#bot button')];
      for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=R(bs[i]),b=R(bs[j]);if(a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1)bad.push(bs[i].id+'/'+bs[j].id)}
      const s=R(document.getElementById('side')),i=R(document.getElementById('info')),b=R(document.getElementById('bot'));
      if(s.bottom>b.top)bad.push('side/bot');if(document.getElementById('info').style.display=='block'&&i.bottom>b.top)bad.push('info/bot');if(i.left<s.right&&document.getElementById('info').style.display=='block')bad.push('side/info');
      const bot=document.getElementById('bot');return 'Überlappungen: '+(bad.join(',')||'keine')+' · Leiste '+Math.round(b.width)+' px, scrollt: '+(bot.scrollWidth>bot.clientWidth)})()"""))
asyncio.run(session(f))
