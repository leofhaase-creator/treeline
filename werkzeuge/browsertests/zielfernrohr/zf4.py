import asyncio,sys,json
sys.path.insert(0,'/home/claude/tests')
from tlo import *
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,'tmpview/zf.html',w=900,h=1400)
    for spec in sys.argv[2:]:
      gid,gl=spec.split(':');gl=None if gl=='-' else gl
      ax=await pg.evaluate("([g,l])=>close3(g,l,800,240,[-.3,.1,-.03,.09])",[gid,gl]);print(spec,ax)
    await asyncio.sleep(.5);await pg.screenshot(path='bilder/'+sys.argv[1]+'.png',full_page=True)
    print([l for l in logs if 'GPU stall' not in l][:5]);await b.close()
asyncio.run(main())
