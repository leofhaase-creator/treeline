import asyncio,sys,json
sys.path.insert(0,'/home/claude/tests')
from tlo import *
from tlo import _serve
async def main():
  W,H=1180,664
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    ctx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1)
    await ctx.route('**/*',_serve);await ctx.add_init_script('window.TL_TESTORDNER=true')
    pg=await ctx.new_page();logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERROR: '+str(e)))
    await pg.goto(BASE+'branch/',timeout=180000)
    await wait_for(pg,"typeof SAVE!=='undefined'&&SAVE.gateDone&&PL.onFoot&&GLBA.ready",300,2)
    for gun,gl in [(a.split(':')[0],a.split(':')[1]) for a in sys.argv[1:]]:
      await pg.evaluate(f"paused=false;shopLoad();for(const w of ['{gun}'])if(!SH.weapons.includes(w))SH.weapons.push(w);if(!SH.glasses.includes('{gl}'))SH.glasses.push('{gl}');SH.active='{gun}';SH.pair=['{gun}',null];SH.fit['{gun}']=Object.assign(SH.fit['{gun}']||{{stock:'holz',supp:null}},{{glass:'{gl}',ammo:'{gun}_tm'}});SH.ammo['{gun}_tm']=20;shopSave();applyShop();buildRifle();buildReticle();0")
      await wait_for(pg,f"typeof ZF!=='undefined'&&ZF.ready('{gl}')",60,.5);await pg.evaluate("buildRifle();optWant=null;0");await asyncio.sleep(2)
      await pg.screenshot(path=f'bilder/bz_{gun}_{gl}_halten.png')
      print(gun,gl,await pg.evaluate("[VM_ADS.y.toFixed(4),VM_ADS.z.toFixed(4)].join(' ')"))
      await pg.evaluate("wantOptic('scope');0")
      for k,t in enumerate([.55,.75]):
        await wait_for(pg,f"optP>{t}",20,.05);await pg.screenshot(path=f'bilder/bz_{gun}_{gl}_an{k}.png')
      await wait_for(pg,"optP>.97",20,.2);await asyncio.sleep(.6);await pg.screenshot(path=f'bilder/bz_{gun}_{gl}_durch.png')
      await pg.evaluate("optWant=null;0");await asyncio.sleep(1.5)
    print([l for l in logs if 'PAGEERROR' in l][:5])
    await b.close()
asyncio.run(main())
