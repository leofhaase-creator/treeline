# Hilfe: Seiten aus dem Repo per Playwright-route ausliefern (Adresse http://tl.test/), Bilder machen.
# python3 pw.py SEITE OUT.png [JS-vor-dem-Bild] [warte-auf-js] [breite hoehe]
import sys,os,mimetypes,asyncio,json
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
async def handle(route):
    u=route.request.url.split('?')[0].split('#')[0]
    if not u.startswith('http://tl.test/'):return await route.abort()
    p=os.path.join(ROOT,u[len('http://tl.test/'):])
    if p.endswith('/'):p+='index.html'
    if not os.path.isfile(p):return await route.fulfill(status=404,body='nf')
    await route.fulfill(status=200,body=open(p,'rb').read(),headers={'content-type':mimetypes.guess_type(p)[0] or 'application/octet-stream'})
async def session(fn,w=1180,h=664):
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=1)
        pg=await c.new_page();logs=[]
        pg.on('console',lambda m:logs.append(m.type+': '+m.text));pg.on('pageerror',lambda e:logs.append('PAGEERROR: '+str(e)))
        await pg.route('**/*',handle)
        try:await fn(pg)
        finally:
            for l in logs:print(l)
            await b.close()
if __name__=='__main__':
    page,out=sys.argv[1],sys.argv[2];js=sys.argv[3] if len(sys.argv)>3 else '';wait=sys.argv[4] if len(sys.argv)>4 else 'window.READY'
    async def f(pg):
        await pg.goto('http://tl.test/'+page,timeout=180000)
        await pg.wait_for_function(wait,timeout=180000)
        if js:print(await pg.evaluate(js))
        await pg.wait_for_timeout(400);await pg.screenshot(path=out)
    asyncio.run(session(f))
