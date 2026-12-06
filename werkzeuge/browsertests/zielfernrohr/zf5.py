import asyncio,sys,json
sys.path.insert(0,'/home/claude/tests')
from tlo import *
PAGE=sys.argv[1] if len(sys.argv)>1 else 'treeline/shop.html'
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,PAGE,w=1180,h=664,touch=True)
    await asyncio.sleep(2)
    await pg.evaluate("""(()=>{const S=JSON.parse(localStorage.getItem('ansitz-shop1')||'null')||{money:0,weapons:['r308'],glasses:[],supps:[],ammo:{},fit:{},active:'r308',pair:['r308',null]};S.weapons=['r222','w65','r308','kipp','r93','r3006','m300'];S.glasses=['rd1','z624','z28','z312','z416','z212','z2515','z318','th15'];S.money=99999;S.fit.r93={glass:'z2515',ammo:null,stock:'holz',supp:null};S.active='r93';S.pair=['r93',null];localStorage.setItem('ansitz-shop1',JSON.stringify(S))})()""")
    await pg.reload();await asyncio.sleep(2)
    async def tab(name,n,wait=5):
      await pg.evaluate("""((t)=>{const b=[...document.querySelectorAll('#tabs button')].find(x=>x.textContent.startsWith(t));b&&b.click()})""",name);await asyncio.sleep(wait)
      await pg.screenshot(path=f'bilder/{n}.png')
    await tab('Zielfernrohre','zf_shop',6)
    await pg.evaluate("window.scrollTo(0,0);document.querySelector('main').scrollTop=400");await asyncio.sleep(1);await pg.screenshot(path='bilder/zf_shop2.png')
    await tab('Ausrüsten','zf_bench0',4)
    await pg.evaluate("(()=>{const g=[...document.querySelectorAll('g.call')].find(x=>x.getAttribute('aria-label').startsWith('ZIELF'));g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))})()");await asyncio.sleep(5);await pg.screenshot(path='bilder/zf_bench.png')
    await pg.evaluate("document.querySelector('main').scrollTop=9999");await asyncio.sleep(1);await pg.screenshot(path='bilder/zf_bench2.png')
    await pg.evaluate("(()=>{const b=[...document.querySelectorAll('.look .btn')][0];b&&b.click()})()");await asyncio.sleep(1);await pg.screenshot(path='bilder/zf_look1.png')
    await pg.evaluate("(()=>{const b=[...document.querySelectorAll('.lzoom .btn')][1];for(let i=0;i<8;i++)b.click()})()");await asyncio.sleep(.5);await pg.screenshot(path='bilder/zf_look2.png')
    print([l for l in logs if 'PAGEERROR' in l or 'error' in l.lower()][:6])
    await b.close()
asyncio.run(main())
