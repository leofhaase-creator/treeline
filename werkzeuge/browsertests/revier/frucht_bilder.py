# Bilder der Feldfrüchte: python3 frucht_bilder.py <vorsatz> name:monat:x:z:blick:neigung:höhe[:fov][:uhr] …   (ohne Anzeigen, Kamera fest)
import sys,json,subprocess,os
pre=sys.argv[1];js="const o=[];await S.pg.q(\"if(!window.__nohud){window.__nohud=1;const s=document.createElement('style');s.id='nohudcss';s.textContent='body.nohud > *:not(#game),body.nohud #game > *:not(canvas){visibility:hidden!important}';document.head.appendChild(s)}document.body.classList.add('nohud');rifle.visible=false;if(!window.__rv){window.__rv=1;const u=updateViewmodel;updateViewmodel=function(){const r=u.apply(this,arguments);if(window.__v)rifle.visible=false;return r}}\");"
for v in sys.argv[2:]:
    n,mo,x,z,y,p,h,*r=v.split(':');f=r[0] if r and r[0] else '0';uhr=r[1] if len(r)>1 else '780'
    js+=f"""await S.pg.q(`(()=>{{if(JL.monat!=={mo})JL.setzen({mo},1);tdSet({uhr},true);window.__v={{x:{x},z:{z},yaw:{y},p:{p},h:{h},f:{f}}};if(!window.__vw){{window.__vw=1;const _r=renderer.render;renderer.render=function(s,c){{if(s===scene&&window.__v&&c===cam){{const v=window.__v;cam.position.set(v.x,heightAt(v.x,v.z)+v.h,v.z);yaw=v.yaw;cam.rotation.set(v.p,v.yaw,0,'YXZ');if(v.f){{cam.fov=v.f;cam.updateProjectionMatrix()}}cam.updateMatrixWorld();placeSun(v.x,v.z);if(v.h>150){{scene.fog.near=2000;scene.fog.far=6000;cam.far=6000;cam.updateProjectionMatrix()}}}}const q=_r.apply(this,arguments);if(s===scene)window.__inf=[renderer.info.render.calls,renderer.info.render.triangles];return q}}}}PL.onFoot=true;PL.x={x};PL.z={z};yaw={y};pitch={p};document.body.classList.add('walk')}})()`);
for(let i=0;i<40;i++){{await W(250);if(await S.pg.q('Math.abs(REVIER.WELTB.lx-({x}))<1&&!REVIER.WELTB.Q.length&&Math.abs(cam.position.x-({x}))<1'))break}}await W(700);
o.push(['{n}',await S.pg.q('__inf')]);await S.bild('{pre}{n}');"""
js+="await S.pg.q(\"document.body.classList.remove('nohud');window.__v=null\");return [o,S.pg.errs]"
print(subprocess.run(['./r.sh'],input=js,text=True,capture_output=True).stdout)
