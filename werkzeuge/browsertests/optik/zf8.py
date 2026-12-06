import asyncio,sys,json
sys.path.insert(0,'/home/claude/tests')
from tlo import *
CLICK="""((t)=>{const c=[...document.querySelectorAll('.card')].find(x=>x.querySelector('h3')&&x.querySelector('h3').textContent.startsWith(t));c&&c.dispatchEvent(new MouseEvent('click',{bubbles:true}));return !!c})"""
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,'treeline/shop.html',w=1180,h=664,touch=True)
    await asyncio.sleep(2)
    await pg.evaluate("""(()=>{const S=JSON.parse(localStorage.getItem('ansitz-shop1')||'null')||{money:0,weapons:['r308'],glasses:[],supps:[],ammo:{},fit:{},active:'r308',pair:['r308',null]};S.weapons=['r222','w65','r308','kipp','r93','r3006','m300'];S.glasses=['rd1','z624','z28','z312','z416','z212','z2515','z318','th15'];S.binos=['g8','g12','th'];S.money=99999;localStorage.setItem('ansitz-shop1',JSON.stringify(S))})()""")
    await pg.reload();await asyncio.sleep(2)
    async def tab(name,wait=6):
      await pg.evaluate("""((t)=>{const b=[...document.querySelectorAll('#tabs button')].find(x=>x.textContent.startsWith(t));b&&b.click()})""",name);await asyncio.sleep(wait)
    async def shot(n):await pg.screenshot(path=f'bilder/{n}.png')
    await tab('Zielfernrohre');await shot('o_karten1')
    await pg.evaluate("document.querySelector('main').scrollTop=9999");await asyncio.sleep(1);await shot('o_karten2')
    for t,n,acts in [('2,5–15',"o_z2515",[]),('2,5–15',"o_z2515_max",["(()=>{for(let i=0;i<20;i++)document.querySelectorAll('.orow .btn')[1].click()})()"]),
                     ('2,5–15',"o_z2515_200m",["(()=>{const c=document.querySelector('.odist');c.click();c.click();c.click()})()"]),
                     ('Rotpunkt',"o_rd1",[]),('Nachtauge',"o_th15",["(()=>{for(let i=0;i<4;i++)document.querySelectorAll('.orow .btn')[1].click()})()"]),('1–6',"o_z624",[])]:
      print(t,await pg.evaluate(CLICK,t));await asyncio.sleep(4)
      for a in acts:await pg.evaluate(a);await asyncio.sleep(.5)
      await shot(n);await pg.evaluate("OPTIK.close()")
    await tab('Ferngläser',5);await shot('o_binokarten')
    for t,n in [('Fernglas 8',"o_g8"),('Fernglas 12',"o_g12"),('Nachtauge',"o_th")]:
      print(t,await pg.evaluate(CLICK,t));await asyncio.sleep(4);await shot(n);await pg.evaluate("OPTIK.close()")
    print([l for l in logs if 'PAGEERROR' in l or ('error' in l.lower() and 'ERR_FAILED' not in l)][:6])
    await b.close()
asyncio.run(main())
