// Im Browser: Z.bild(gruppe,{yaw,pitch,dist,ty,fov,w,h,achsen}) → Data-URL; Gruppe in cm-Raum der Trophäe, wird mit Maßstab sc gezeigt
window.Z=window.Z||{};
Z.sc=Z.sc||(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x3a2e24);s.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.9));const l=new THREE.DirectionalLight(0xffe6c4,1.1);l.position.set(1.5,2,3);s.add(l);return s})();
Z.bild=(g,o)=>{o=o||{};const sc=Z.sc;sc.add(g);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()).length();
 const W=o.w||innerWidth,H=o.h||innerHeight,cam=new THREE.PerspectiveCamera(o.fov||30,W/H,1,2000),d=(o.dist||1.5)*sz,yaw=o.yaw||0,pt=o.pitch||0;
 const t=o.t?new THREE.Vector3(...o.t):c;cam.position.set(t.x+Math.sin(yaw)*Math.cos(pt)*d,t.y+Math.sin(pt)*d,t.z+Math.cos(yaw)*Math.cos(pt)*d);cam.lookAt(t);
 let ax=null;if(o.achsen){ax=new THREE.AxesHelper(30);sc.add(ax)}
 renderer.setSize&&0;renderer.clear();renderer.render(sc,cam);const u=renderer.domElement.toDataURL('image/jpeg',.88);sc.remove(g);if(ax)sc.remove(ax);return u};
Z.hirsch=(st,seed,kg,alt)=>HT.trophyGroup(HT.make(st,seed,kg,alt));

// Heißladen: Z.heiss('js/rotwildscan.js','RWS',[Ende-Marker]) lädt die Datei neu, wertet nur den Modul-Teil aus und übernimmt die Funktionen ins vorhandene Objekt
Z.heiss=async(datei,name,ende)=>{let t=await (await fetch(datei+'?'+Date.now())).text();if(ende){const i=t.indexOf(ende);if(i>0)t=t.slice(0,i)}
 t=t.replace('const '+name+'=','window.__neu='+'');(0,eval)(t);const N=window.__neu,O=window[name]||eval(name);
 for(const k of Object.keys(N)){const d=Object.getOwnPropertyDescriptor(N,k);if(d&&typeof d.value==='function')O[k]=d.value}return Object.keys(N).length};
