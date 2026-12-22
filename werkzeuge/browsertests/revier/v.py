import sys,json,subprocess
# v.py name x z yaw pitch hoch fov ; mehrere mit ,
vs=[v.split(':') for v in sys.argv[1:]]
js="const o=[];"
for n,x,z,y,p,h,*r in vs:
    f=r[0] if r else '0'
    js+=f"""await S.pg.q(`(()=>{{window.__v={{x:{x},z:{z},yaw:{y},p:{p},h:{h},f:{f}}};if(!window.__vw){{window.__vw=1;const _r=renderer.render;renderer.render=function(s,c){{if(s===scene&&window.__v&&c===cam){{const v=window.__v;cam.position.set(v.x,heightAt(v.x,v.z)+v.h,v.z);yaw=v.yaw;cam.rotation.set(v.p,v.yaw,0,'YXZ');if(v.f){{cam.fov=v.f;cam.updateProjectionMatrix()}}cam.updateMatrixWorld();placeSun(v.x,v.z)}}const q=_r.apply(this,arguments);if(s===scene)window.__inf=[renderer.info.render.calls,renderer.info.render.triangles];return q}}}}PL.onFoot=true;PL.x={x};PL.z={z};yaw={y};pitch={p};document.body.classList.add('walk')}})()`);
for(let i=0;i<12;i++){{await W(400);if(await S.pg.q('Math.abs(REVIER.WELTB.lx-({x}))<1&&!REVIER.WELTB.Q.length&&Math.abs(cam.position.x-({x}))<1'))break}}await W(900);
o.push(['{n}',await S.pg.q('__inf'),await S.pg.q('REVIER.WELTB.stat.ankunftMs')]);await S.bild('{n}');"""
js+="return [o,S.pg.errs||S.pg.fehler()]"
print(subprocess.run(['./r.sh'],input=js,text=True,capture_output=True).stdout)
