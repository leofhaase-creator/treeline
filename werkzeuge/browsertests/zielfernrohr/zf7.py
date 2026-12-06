import asyncio,sys,json,base64
sys.path.insert(0,'/home/claude/tests')
from tlo import *
SIDE="""async([gun,gl])=>{shopLoad();if(!SH.weapons.includes(gun))SH.weapons.push(gun);if(!SH.glasses.includes(gl))SH.glasses.push(gl);SH.active=gun;SH.pair=[gun,null];SH.fit[gun]=Object.assign(SH.fit[gun]||{stock:'holz',supp:null},{glass:gl});shopSave();applyShop();buildRifle();
 for(let i=0;i<100&&!(ZF.ready(gl)&&GUNM[gun]);i++)await new Promise(r=>setTimeout(r,300));buildRifle();
 const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(900,360);
 const keepP=rifle.position.clone(),keepR=rifle.rotation.clone(),vis=rifle.visible;rifle.position.copy(VM_ADS);rifle.rotation.set(0,0,0);rifle.visible=true;rifle.updateMatrixWorld(true);
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.006,12,8),new THREE.MeshBasicMaterial({color:0xff2020}));vmScene.add(eye);
 const ax=new THREE.Mesh(new THREE.BoxGeometry(.001,.001,.6),new THREE.MeshBasicMaterial({color:0xff2020}));ax.position.z=-.3;vmScene.add(ax);
 const c=new THREE.OrthographicCamera(-.05,.4,.09,-.09,.01,5);c.position.set(1,0,-.15);c.lookAt(0,0,-.15);
 c.left=-.4;c.right=.05;c.updateProjectionMatrix();
 const bg=vmScene.background;vmScene.background=new THREE.Color(0x9aa0a6);R.render(vmScene,c);vmScene.background=bg;vmScene.remove(eye);vmScene.remove(ax);
 rifle.position.copy(keepP);rifle.rotation.copy(keepR);rifle.visible=vis;return R.domElement.toDataURL()}"""
async def main():
  async with async_playwright() as p:
    b,pg,logs=await open_page(p,'treeline/test/',w=900,h=600,touch=True)
    await wait_for(pg,"typeof SAVE!=='undefined'&&SAVE.gateDone&&PL.onFoot",300,2)
    for a in sys.argv[2:]:
      g,l=a.split(':');u=await pg.evaluate(SIDE,[g,l])
      open(f'bilder/{sys.argv[1]}_{g}_{l}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print([l for l in logs if 'PAGEERROR' in l][:5]);await b.close()
asyncio.run(main())
