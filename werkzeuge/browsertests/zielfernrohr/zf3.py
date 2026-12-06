import asyncio,sys
sys.path.insert(0,'/home/claude/tests')
from tlo import *
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,'tmpview/zf.html',w=800,h=600)
    print(await pg.evaluate("([g,l])=>dbg(g,l)",sys.argv[1:3]));await b.close()
asyncio.run(main())
