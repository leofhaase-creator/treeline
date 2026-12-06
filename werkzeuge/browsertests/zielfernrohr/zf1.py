import asyncio,sys
sys.path.insert(0,'/home/claude/tests')
from tlo import *
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,'tmpview/zf.html',w=1300,h=900)
    guns=sys.argv[1].split(',');gls=[None if g=='-' else g for g in sys.argv[2].split(',')]
    await pg.evaluate(f"run({guns},{[g or None for g in gls]})".replace('None','null'))
    await asyncio.sleep(1);await pg.screenshot(path='bilder/'+sys.argv[3]+'.png',full_page=True)
    print([l for l in logs if 'GPU stall' not in l][:5]);await b.close()
asyncio.run(main())
