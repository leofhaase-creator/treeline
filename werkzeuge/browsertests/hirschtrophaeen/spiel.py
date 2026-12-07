# Spieltest Hirsch-Trophäen (1180×664, Touch): Kopie des Repos → Testordner bauen → Hirsch erlegen → Auswertung → Präparieren → Lodge
# Aufruf: python3 spiel.py AUSGABEORDNER
import asyncio,sys,os,shutil,subprocess,mimetypes,json,time
from playwright.async_api import async_playwright
REPO=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'));OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
RUN='/tmp/tlrun/treeline';shutil.rmtree('/tmp/tlrun',ignore_errors=True)
shutil.copytree(REPO,RUN,ignore=shutil.ignore_patterns('.git'))
subprocess.run(['bash','werkzeuge/testordner.sh'],cwd=RUN,check=True)
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];BASE='http://treeline.local/'
async def serve(route):
  u=route.request.url
  if not u.startswith(BASE):return await route.abort()
  f=os.path.join(RUN,u[len(BASE):].split('?')[0].split('#')[0])
  if os.path.isdir(f):f=os.path.join(f,'index.html')
  if not os.path.isfile(f):return await route.fulfill(status=404,body='nf')
  await route.fulfill(status=200,body=open(f,'rb').read(),headers={'content-type':mimetypes.guess_type(f)[0] or 'application/octet-stream'})
SETUP="""(([kk,dist,side,st])=>{if(st!=null)HT.next={st,seed:4242+st,kg:.7};let a=makeAnimal(kk);HT.next=null;a.g.userData.animal=a;scene.add(a.g);animals.push(a);
  for(const x of animals)if(x!==a&&x.g.position.y>-100){x.g.position.y-=500}
  const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,dist);p.y=heightAt(p.x,p.z);
  a.g.position.copy(p);a.g.rotation.set(0,Math.atan2(f.x,f.z)+side*Math.PI/2,0);a.v=0;a.state='stand';a.wait=999;a.g.updateMatrixWorld(true);
  const w=cfg.weapon;SH.ammo[w+'_tm']=50;SH.fit[w]=SH.fit[w]||{};SH.fit[w].ammo=w+'_tm';window._ta=a;return a.kk+' '+(a.ht?a.ht.name+' '+a.ht.e.join('+')+' '+a.ht.pts+' '+a.ht.medal:'-')})"""
KILL="""(()=>{const a=window._ta;ANA.attach(a);a.g.updateMatrixWorld(true);const m=a.anaParts.find(x=>x.userData.part==='lungeL');m.geometry.computeBoundingSphere();
 const tgt=m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld),o=cam.position.clone(),dist=o.distanceTo(tgt),w=W(),aim=tgt.clone();aim.y+=dropAt(dist,w);
 resolveShot({o,d:aim.sub(o).normalize(),dist,w,t:0});if(a.state!=='down'){knockDown(a,'fold');a.fall=1;if(!a.rep)bagIt(a,'Test',10)}
 PL.x=a.g.position.x+2;PL.z=a.g.position.z+1;updatePirsch(.016);return a.state})()"""
async def shot(pg,n,w=1.5):
  await asyncio.sleep(w);await pg.screenshot(path=f'{OUT}/{n}.png');print('Bild',n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    ctx=await b.new_context(viewport={'width':1180,'height':664},has_touch=True,is_mobile=True,device_scale_factor=1);await ctx.route('**/*',serve)
    pg=await ctx.new_page();logs=[];pg.on('console',lambda m:logs.append(m.type+': '+m.text) if m.type in('error','warning') else None);pg.on('pageerror',lambda e:logs.append('PAGEERROR: '+str(e)))
    await pg.goto(BASE+'test/',timeout=180000)
    t0=time.time()
    while time.time()-t0<300:
      try:
        if await pg.evaluate("typeof SAVE!=='undefined'&&SAVE.gateDone&&PL.onFoot&&GLBA.ready&&HT.ready&&typeof WK!=='undefined'&&!!WK.ext"):break
      except Exception:pass
      await asyncio.sleep(2)
    print('bereit nach',round(time.time()-t0),'s')
    await pg.evaluate("paused=false;0")
    # 1) Zwölfer quer auf 18 m, normal und im Glas
    print(await pg.evaluate(SETUP,['hirsch',18,1,4]));await pg.evaluate("pitch=.02;0");await shot(pg,'01_hirsch_18m',2.5)
    await pg.evaluate("optWant='glass';0");await shot(pg,'02_glas_18m',2.5)
    print(await pg.evaluate(SETUP,['hirsch',85,1,6]));await shot(pg,'03_glas_85m_16ender',2)
    print('Dreiecke Geweih (LOD)',await pg.evaluate("(()=>{let n=0;window._ta.htW.traverse(o=>{if(o.isMesh&&o.geometry.index)n+=o.geometry.index.count/3});return Math.round(n)})()"))
    await pg.evaluate("optWant=null;0");await shot(pg,'04_85m_ohne_glas',2.5)
    print('Dreiecke ohne Glas',await pg.evaluate("(()=>{let n=0;window._ta.htW.traverse(o=>{if(o.isMesh&&o.geometry.index)n+=o.geometry.index.count/3});return Math.round(n)})()"))
    # Kopf aus der Nähe im Spiel (Übergang Geweih – Schädel)
    for st,nm in [(4,'13_kopf_nah_zwoelfer'),(1,'14_kopf_nah_sechser'),(6,'15_kopf_nah_sechzehn')]:
      print(await pg.evaluate(SETUP,['hirsch',3.2,1,st]))
      await pg.evaluate("""(()=>{const a=window._ta;a.wait=999;a.state='stand';a.g.updateMatrixWorld(true);const h=a.glb.head.getWorldPosition(new THREE.Vector3());const dx=h.x-cam.position.x,dz=h.z-cam.position.z,dy=h.y+.15-cam.position.y;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));return 0})()""")
      await pg.evaluate("optWant='glass';0");await shot(pg,nm,2.5);await pg.evaluate("optWant=null;0")
    print('Zeit Geweih bauen (ms)',await pg.evaluate("(()=>{const t0=performance.now();const a=makeAnimal('hirsch');const t1=performance.now();const g=a.htW&&a.htW.children[0];let t2=t1;if(g){const L=HT.light(g.geometry,HT.ZELLE,a.ht.S.sides.join(','));t2=performance.now();const L2=HT.light(g.geometry,HT.ZELLE,a.ht.S.sides.join(','));return [Math.round(t1-t0),Math.round(t2-t1),Math.round(performance.now()-t2)]}return [Math.round(t1-t0)]})()"))
    # 2) erlegen, bergen → Auswertung mit Trophäe
    print(await pg.evaluate(SETUP,['hirsch',20,1,5]));print('Zustand',await pg.evaluate(KILL))
    m0=await pg.evaluate("SH.money");await pg.evaluate("updateInteract();harvestA=harvestA||window._ta;harvest();0");await asyncio.sleep(1.5)
    print('Auswertung offen',await pg.evaluate("revOpen"),'Kasten',await pg.evaluate("$('htBox')&&$('htBox').innerText"))
    await shot(pg,'05_auswertung_vierzehner',2)
    await pg.evaluate("document.querySelector('#htBox details').open=true;0");await shot(pg,'06_auswertung_messwerte',1)
    print('Überlappung',await pg.evaluate("""(()=>{const R=id=>{const e=$(id);if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};const lp=R('revLP'),bot=R('revBot'),rp=R('revRP');
      const ov=(a,b)=>a&&b&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];return {lp,bot,rp,lp_bot:ov(lp,bot),lp_rp:ov(lp,rp),scroll:$('revLP').scrollHeight>$('revLP').clientHeight}})()"""))
    await pg.evaluate("$('htPrepB').click();0");await asyncio.sleep(.5)
    print('Geld',await pg.evaluate("SH.money")-m0,'Trophäen',await pg.evaluate("JSON.stringify(SH.trophaeen)"))
    await pg.evaluate("$('revLP').scrollTop=9999;0");await shot(pg,'07_praepariert',1)
    print('Spielstand',await pg.evaluate("JSON.stringify(saveCollect().ausruestung.trophaeen.map(t=>t.n+' '+t.p))"))
    await pg.evaluate("closeReview();0")
    # 3) Alttier → keine Wertung; Spießer → zu schwach
    print(await pg.evaluate(SETUP,['alttier',20,1,None]));print(await pg.evaluate(KILL));await pg.evaluate("updateInteract();harvestA=harvestA||window._ta;harvest();0");await asyncio.sleep(1)
    print('Alttier',await pg.evaluate("$('htBox')&&$('htBox').innerText"));await shot(pg,'08_alttier_keine_wertung',1.5);await pg.evaluate("closeReview();0")
    print(await pg.evaluate(SETUP,['hirsch',20,1,0]));print(await pg.evaluate(KILL));await pg.evaluate("updateInteract();harvestA=harvestA||window._ta;harvest();0");await asyncio.sleep(1)
    print('Spießer',await pg.evaluate("$('htBox')&&$('htBox').innerText"));await shot(pg,'09_spiesser_zu_schwach',1.5);await pg.evaluate("closeReview();0")
    # Sechzehnender dazu präparieren (für die Wand)
    print(await pg.evaluate(SETUP,['hirsch',20,1,6]));print(await pg.evaluate(KILL));await pg.evaluate("updateInteract();harvestA=harvestA||window._ta;harvest();0");await asyncio.sleep(1);await pg.evaluate("$('htPrepB')&&$('htPrepB').click();closeReview();0")
    print(await pg.evaluate(SETUP,['hirsch',20,1,2]));print(await pg.evaluate(KILL));await pg.evaluate("updateInteract();harvestA=harvestA||window._ta;harvest();0");await asyncio.sleep(1);await pg.evaluate("$('htPrepB')&&$('htPrepB').click();closeReview();0")
    print('Liste',await pg.evaluate("SH.trophaeen.map(t=>t.n+' '+t.p+' '+t.m)"))
    # 4) Lodge: Wand und Ansicht
    await pg.evaluate("lodgeEnter(true);0");await asyncio.sleep(3)
    await pg.evaluate("PL.x=LODGE.IX+2.3;PL.z=LODGE.IZ-.4;yaw=0;pitch=.12;0");await shot(pg,'10_lodge_wand',3)
    await pg.evaluate("actTarget={k:'isle_troph',label:'Trophäenwand'};doAct();0");await shot(pg,'11_trophaeen_ansicht',3)
    await pg.evaluate("(()=>{const b=document.querySelectorAll('#htL button.it');if(b[1])b[1].click();return b.length})()");await shot(pg,'12_ansicht_zweite',2.5)
    print('Überlappung Ansicht',await pg.evaluate("""(()=>{const R=id=>{const r=$(id).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};const a=R('htL'),b=R('htR'),c=R('htX');const ov=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];return {L_R:ov(a,b),L_X:ov(a,c),R_X:ov(b,c)}})()"""))
    await pg.evaluate("$('htX').click();0");await asyncio.sleep(.5);print('zu',await pg.evaluate("$('htOv').style.display"))
    errs=[l for l in logs if 'PAGEERROR' in l or ('error' in l.lower() and 'ERR_FAILED' not in l and 'GL Driver' not in l and 'favicon' not in l)]
    print('Fehler',errs[:12])
    await b.close()
asyncio.run(main())
