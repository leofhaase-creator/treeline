# Nahbilder: Übergang Stange → Schaufel, Zacken, Rose. python3 schaufel_nah.py OUTDIR [stufen]
import sys,asyncio,os
from pw import session
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
ST=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1,2,3,4,5,6').split(',')]
# Punkte in der rechten Stange (Anteil der Höhe), Blickrichtung
JS='''(([fy,fz,yaw,pitch,dd])=>{const s=SF.CUR.userData.stangen[0];s.mesh.geometry.computeBoundingBox();const b=s.mesh.geometry.boundingBox.clone().applyMatrix4(s.mesh.matrixWorld);
 const y=b.min.y+(b.max.y-b.min.y)*fy;const pa=s.mesh.geometry.attributes.position,p=new THREE.Vector3(),M=s.mesh.matrixWorld;let best=null,bd=1e9,cz=0,n=0,cx=0;
 for(let i=0;i<pa.count;i+=3){p.fromBufferAttribute(pa,i).applyMatrix4(M);if(Math.abs(p.y-y)<1.2){cx+=p.x;cz+=p.z;n++}}
 cx/=n;cz/=n;const H=(b.max.y-b.min.y);if(fy<0){const g=s.g.getWorldPosition(new THREE.Vector3());SF.look(g.x,g.y+2,g.z,dd*100);SF.view(yaw,pitch);return 'rose'}SF.ST.rw=false;SF.look(cx,y,cz,H*dd);SF.view(yaw,pitch);return [cx,y,cz,n]})'''
SH=[('uebergang_seite',[.42,0,1.5708,.1,.55]),('uebergang_vorn',[.42,0,0,.1,.55]),('uebergang_hinten',[.42,0,3.6,.1,.55]),
    ('sprossen',[.18,0,1.5708,.1,.45]),('sprossen_schraeg',[.18,0,.9,.25,.45]),('zacken',[.75,0,1.5708,.05,.5]),('zacken_innen',[.75,0,-1.3,.05,.5]),('rose',[-1,0,.9,.35,.3]),('rose_unten',[-1,0,2.5,-.3,.3])]
async def f(pg):
    await pg.goto('http://tl.test/test-damwild/schaufeln.html',timeout=180000);await pg.wait_for_function('window.READY',timeout=600000,polling=500)
    await pg.evaluate("document.getElementById('sR').click()");await pg.wait_for_timeout(300)
    for t in ST:
        await pg.evaluate(f'SF.sel({t})');await pg.wait_for_timeout(300)
        for n,a in SH:
            if t==0 and not n.startswith('rose'):continue
            await pg.evaluate(JS+f'({a})');await pg.wait_for_function('SF.rendered()',timeout=60000);await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'{OUT}/n{t}_{n}.png',clip={'x':215,'y':0,'width':690,'height':600});print('Bild',t,n,flush=True)
asyncio.run(session(f))
