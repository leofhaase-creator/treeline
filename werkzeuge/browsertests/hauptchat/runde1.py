import asyncio,os,mimetypes,sys
from playwright.async_api import async_playwright
ROOT='/home/claude/treeline'
B='http://tl.test/treeline/'
async def route(r):
  u=r.request.url.split('?')[0].split('#')[0]
  if not u.startswith(B): return await r.abort()
  p=os.path.join(ROOT,u[len(B):] or 'index.html')
  if os.path.isdir(p): p=os.path.join(p,'index.html')
  if not os.path.isfile(p): return await r.fulfill(status=404,body='nf')
  await r.fulfill(status=200,body=open(p,'rb').read(),content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream')
async def page(p,url,touch=True):
  b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  c=await b.new_context(viewport={'width':1180,'height':664},has_touch=touch)
  await c.route('**/*',route)
  pg=await c.new_page();logs=[]
  pg.on('pageerror',lambda e:logs.append('PAGEERROR '+str(e)))
  pg.on('console',lambda m:logs.append(m.type+' '+m.text) if m.type=='error' else None)
  await pg.goto(B+url,timeout=180000);return b,pg,logs
CLICK="""((t)=>{const c=[...document.querySelectorAll('.card')].find(x=>x.querySelector('h3')&&x.querySelector('h3').textContent.startsWith(t));c&&c.dispatchEvent(new MouseEvent('click',{bubbles:true}));return !!c})"""
async def shop(p):
  b,pg,logs=await page(p,'test/shop.html');await asyncio.sleep(3)
  await pg.evaluate("""(()=>{const S=JSON.parse(localStorage.getItem('ansitz-shop1')||'null')||{money:0,weapons:['r308'],glasses:[],supps:[],ammo:{},fit:{},active:'r308',pair:['r308',null]};S.weapons=['r222','w65','r308','r93','r3006','m300'];S.glasses=['rd1','z624','z2515','th15'];S.binos=['g8','g12','th'];S.money=99999;localStorage.setItem('ansitz-shop1',JSON.stringify(S))})();0""")
  await pg.reload(timeout=180000);await asyncio.sleep(3)
  async def tab(t,w=6):
    await pg.evaluate("((t)=>{const b=[...document.querySelectorAll('#tabs button,nav button')].find(x=>x.textContent.startsWith(t));b&&b.click()})",t);await asyncio.sleep(w)
  await tab('Zielfernrohre');await pg.screenshot(path='bilder/r1_karten.png')
  print('Karte 2,5–15:',await pg.evaluate(CLICK,'2,5–15'));await asyncio.sleep(5)
  await pg.evaluate("(()=>{const c=document.querySelector('.odist');c&&c.click()})();0");await asyncio.sleep(1)
  await pg.screenshot(path='bilder/r1_optik_zf.png');print('OPTIK offen:',await pg.evaluate("!!document.getElementById('optOv')"))
  await pg.evaluate("OPTIK.close();0")
  await tab('Ferngläser',5);print('Karte 12x50:',await pg.evaluate(CLICK,'Fernglas 12'));await asyncio.sleep(5)
  await pg.screenshot(path='bilder/r1_optik_g12.png');await pg.evaluate("OPTIK.close();0")
  print('Laden-Fehler:',logs[:8]);await b.close()
async def game(p):
  b,pg,logs=await page(p,'test/index.html');
  for i in range(30):
    await asyncio.sleep(6)
    st=await pg.evaluate("({ana:typeof ANA!=='undefined',wk:typeof WK!=='undefined',zf:typeof ZF!=='undefined',so:typeof SHOPOBJ!=='undefined',lodge:typeof LODGE!=='undefined'&&!!LODGE.loadMs,test:!!window.TL_TESTORDNER})")
    if st['lodge']:break
  print('Spiel:',st,'nach',(i+1)*6,'s');await pg.screenshot(path='bilder/r1_spiel.png')
  print('Spiel-Fehler:',logs[:8]);await b.close()
async def main():
  async with async_playwright() as p:
    if 'shop' in sys.argv: await shop(p)
    if 'game' in sys.argv: await game(p)
asyncio.run(main())
