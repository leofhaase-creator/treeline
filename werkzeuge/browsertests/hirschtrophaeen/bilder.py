# Prüfbilder: python3 bilder.py AUSGABEORDNER "name|query" ["name|query" ...]   (Server: Repo-Wurzel, Seite kopf.html)
import asyncio,sys,os,threading,http.server,functools,socketserver
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'));OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT);
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
H=functools.partial(Q,directory=ROOT)
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),H);port=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1180,'height':664});logs=[];pg.on('console',lambda m:logs.append(m.type+': '+m.text));pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    for job in sys.argv[2:]:
      name,q=job.split('|',1)
      await pg.goto(f'http://127.0.0.1:{port}/werkzeuge/browsertests/hirschtrophaeen/kopf.html?{q}')
      await pg.wait_for_function('!!window.DONE',timeout=180000);d=await pg.evaluate('JSON.stringify({n:DONE.name,e:DONE.e,p:DONE.pts,m:DONE.medal,err:DONE.err})')
      await pg.screenshot(path=f'{OUT}/{name}.png');print(name,d)
    for l in logs:
      if 'error' in l.lower() or l.startswith('ERR') or 'PED' in l:print(l)
    await b.close()
asyncio.run(main())
