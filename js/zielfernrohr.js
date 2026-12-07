'use strict';
// ===================== Zielfernrohre als 3D-Modell (Laden, Ausrüsten, Waffe im Spiel) =====================
// Grundmodell models/shop/zielfernrohr.glb wird je Glas verformt: Röhre (25,4/30/34 mm), Länge, Objektiv, Farbe.
// Rotpunkt: models/shop/rotpunkt.glb. Wärmebild TH-15 behält sein eigenes Modell (models/scope_th15.json).
// Lage im Modell: Achse = z, Objektiv nach −z, Okular-Ende bei z = 0, Achse bei x = y = 0, Maße in Metern.
// An der Waffe: Okular sitzt beim Okular der Waffe (zOc), das Auge steht im Anschlag ER dahinter (Augenabstand),
// die Ringe reichen genau bis auf das System (nichts schwebt), große Objektive heben das Glas so weit, dass es frei über dem Lauf liegt.
let ZF_LAST=null;
const ZF=(()=>{
  const ok=typeof THREE!=='undefined'&&!!THREE.GLTFLoader;
  const ER=.085;                       // Augenabstand im Anschlag (8,5 cm)
  const T0=.0121,BELL0=.0179,LEN0=.2391,RING0=-.0258; // Grundmodell: Röhre, Objektiv-Glocke (Radius), Länge, Unterkante Ringe
  // Zonen im Grundmodell (z): hier wird gestreckt, ab hier wächst das Objektiv, hier stehen die Ringe
  const ZR0=-.051,ZR1=-.064,ZF0=-.167,ZF1=-.188,ZB0=-.186,ZB1=-.204,RINGS=[[-.066,-.098],[-.138,-.167]];
  // tube = Radius der Mittelröhre, L = Länge, ob = Außendurchmesser Objektiv, col = Farbton
  const SPEC={
    rd1:{f:'rotpunkt'},
    z624:{f:'zf',tube:.015,L:.27,ob:.033,name:'1–6×24'},
    z28:{f:'zf',tube:.0127,L:.315,ob:.05,col:0x3c3e40,name:'2–8×42'},
    z312:{f:'zf',tube:.0127,L:.345,ob:.064,col:0x4a4236,name:'3–12×56'},
    z416:{f:'zf',tube:.015,L:.36,ob:.053,col:0x3c4232,name:'4–16×44'},
    z212:{f:'zf',tube:.015,L:.33,ob:.058,name:'2–12×50'},
    z2515:{f:'zf',tube:.015,L:.355,ob:.065,col:0x42382e,name:'2,5–15×56'},
    z318:{f:'zf',tube:.017,L:.375,ob:.059,col:0x2e3238,name:'3–18×50'},
    th15:{f:'th'}};
  const files={},src={},cbs=[];
  function load(id){const d=SPEC[id];if(!ok||!d||d.f==='th')return Promise.resolve(null);
    if(!files[d.f])files[d.f]=new Promise(res=>{try{new THREE.GLTFLoader().load('models/shop/'+(d.f==='zf'?'zielfernrohr':'rotpunkt')+'.glb',g=>{
      g.scene.updateMatrixWorld(true);const list=[];g.scene.traverse(o=>{if(o.isMesh){const m=o.material;if(m&&m.map&&THREE.sRGBEncoding&&!window.ZF_LINEAR)m.map.encoding=THREE.sRGBEncoding;if(m&&m.map&&window.ZF_LINEAR&&THREE.LinearEncoding)m.map.encoding=THREE.LinearEncoding;if(m&&window.ZF_LINEAR&&m.metalness>.5){m.metalness=.5;if(m.roughness<.4)m.roughness=.4}
        const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);list.push({geo,mat:m})}});src[d.f]=list;res(list);for(const f of cbs.slice())try{f(d.f)}catch(e){}},undefined,()=>res(null))}catch(e){res(null)}});
    return files[d.f]}
  const ready=id=>{const d=SPEC[id];return !!(d&&src[d.f])};
  const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  // Verformung eines Punktes (Grundmodell → Glas): Länge in zwei glatten Röhrenstücken, Objektiv-Glocke, Röhrendicke
  function shaper(d){const s=d.tube/T0,extra=d.L/s-LEN0,lenR=ZR0-ZR1,lenF=ZF0-ZF1;
    const fR=Math.max(.3,(lenR+extra*.3)/lenR),fF=Math.max(.3,(lenF+extra*.7)/lenF),dR=(fR-1)*lenR,dF=(fF-1)*lenF,rb=(d.ob/2)/(BELL0*s);
    const zmap=z=>z>=ZR0?z:z>=ZR1?ZR0+(z-ZR0)*fR:z>=ZF0?z-dR:z>=ZF1?ZF0-dR+(z-ZF0)*fF:z-dR-dF;
    return {s,len:(LEN0+dR+dF)*s,bell:d.ob/2,ringZ:RINGS.map(r=>[zmap(r[0])*s,zmap(r[1])*s]),ringBot:RING0*s,
      f(v){const z=v.z,k=1+(rb-1)*smooth(ZB0,ZB1,z);v.set(v.x*k*s,v.y*k*s,zmap(z)*s)}}}
  // Gerätefarbe (Röhre) – Gläser und Linsen bleiben
  const tinted={};function mat(m,col,key){if(!col||!m.map)return m;const k=key+'|'+m.uuid;if(!tinted[k]){const c=m.clone();c.color=new THREE.Color(col).multiplyScalar(2.2);tinted[k]=c}return tinted[k]}
  // Fertiges Glas bauen. legs(ringIndex) → wie weit die Ringunterkante nach unten wandert (m, + = länger)
  function make(id,legs){const d=SPEC[id],L=src[d.f];if(!L)return null;const g=new THREE.Group(),v=new THREE.Vector3();
    if(d.f==='rotpunkt'){
      const dl=legs?legs(0):0,y0=-.021,yB=-.0504;
      for(const p of L){const geo=p.geo.clone(),pa=geo.attributes.position;
        for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y<y0)pa.setY(i,y-dl*Math.min(1,(y0-y)/(y0-yB)))}
        pa.needsUpdate=true;geo.computeBoundingSphere();const o=new THREE.Mesh(geo,p.mat);o.frustumCulled=false;g.add(o)}
      g.userData={len:.115,bell:.022,ringBot:yB,ringZ:[[-.05,-.115]]};return g}
    const sh=shaper(d);
    for(const p of L){const geo=p.geo.clone(),pa=geo.attributes.position;
      for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);const z0=v.z,y0=v.y;
        let dl=0;if(legs&&y0<-.0135)for(let r=0;r<RINGS.length;r++)if(z0<=RINGS[r][0]+.002&&z0>=RINGS[r][1]-.002)dl=legs(r)*Math.min(1,(-.0135-y0)/(-.0135-RING0));
        sh.f(v);v.y-=dl;pa.setXYZ(i,v.x,v.y,v.z)}
      pa.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();const o=new THREE.Mesh(geo,mat(p.mat,d.col,id));o.frustumCulled=false;g.add(o)}
    g.userData={len:sh.len,bell:sh.bell,ringBot:sh.ringBot,ringZ:sh.ringZ};return g}
  // Glas für sich (Laden): Mitte im Ursprung
  function preview(id){if(!ready(id))return null;const g=make(id,null);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3());const p=new THREE.Group();g.position.sub(c);p.add(g);return p}
  // Höhenprofil der Waffe unter dem Glas: höchster Punkt nahe der Mitte (|x| < 1,2 cm) je 4 mm, ohne das eingebaute Glas
  // Strahlen von oben auf die Waffe (auch lange Dreiecke ohne Eckpunkte in der Nähe werden getroffen)
  function profile(parts,yMax){const B={};yMax=yMax==null?.066:yMax;
    const ms=parts.map(q=>{const m=new THREE.Mesh(q.g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.updateMatrixWorld(true);return m});
    const rc=new THREE.Raycaster(),o=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);
    const at=k=>{if(B[k]!=null)return B[k];let m=-1;for(const x of [-.007,0,.007]){o.set(x,yMax,k*.002);rc.set(o,dn);rc.far=.2;const h=rc.intersectObjects(ms,false);if(h.length)m=Math.max(m,h[0].point.y)}return B[k]=m};
    return z0=>{let m=-1;const a=Math.round(z0/.002);for(let k=a-2;k<=a+2;k++)m=Math.max(m,at(k));return m<-.5?.03:m}}
  function surfMax(surf,za,zb){let m=-1;for(let z=Math.min(za,zb);z<=Math.max(za,zb);z+=.004)m=Math.max(m,surf(z));return m}
  // Glas auf die Waffe setzen. P = {zOc (Okular-Ende), axis0 (übliche Achshöhe), surf(z)} → Gruppe in Waffen-Koordinaten + Achshöhe
  function mount(id,P){if(!ready(id))return null;const d=SPEC[id];
    const probe=make(id,null),u=probe.userData,z=P.zOc;
    let axis=P.axis0;
    if(d.f==='rotpunkt'){const s0=surfMax(P.surf,z+u.ringZ[0][0],z+u.ringZ[0][1]);axis=s0+.036;
      const g=make(id,()=>(axis+u.ringBot)-s0);g.position.set(0,axis,z);feet(g,P.surf,z,u.ringZ[0],u.ringBot,axis,.026);return {g,axis,zOc:z,len:u.len}}
    const rs=u.ringZ.map(r=>surfMax(P.surf,z+r[0],z+r[1]));
    for(const s0 of rs)axis=Math.max(axis,s0+d.tube+.005);
    axis=Math.max(axis,surfMax(P.surf,z-u.len+.05,z-u.len)+u.bell+.004);  // Objektiv frei über dem Lauf
    ZF_LAST={rs,axis,ringBot:u.ringBot,ringZ:u.ringZ.map(r=>[z+r[0],z+r[1]])};const g=make(id,r=>(axis+u.ringBot)-rs[r]);g.position.set(0,axis,z);
    u.ringZ.forEach((r,i)=>feet(g,P.surf,z,r,rs[i]-axis,axis,.019));return {g,axis,zOc:z,len:u.len}}
  // Montagefüße: füllen unter jedem Ring bis auf die tiefste Stelle der Waffe darunter (nichts schwebt, auch über dem Auswurffenster)
  let footMat=null;
  function feet(g,surf,z,r,bot,axis,w){if(!footMat)footMat=new THREE.MeshStandardMaterial({color:0x0d0e0f,metalness:.35,roughness:.5});
    const za=z+Math.max(r[0],r[1]),zb=z+Math.min(r[0],r[1]),L=za-zb-.002;let lo=9;for(let q=zb+.001;q<=za-.001;q+=.002)lo=Math.min(lo,surf(q));
    let mb=9;for(const o of g.children){if(!o.isMesh||o.material===footMat)continue;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i++){const vz=pa.getZ(i)+z;if(vz<=za&&vz>=zb)mb=Math.min(mb,pa.getY(i))}}
    if(mb<9)bot=mb;const yTop=bot+.004,yBot=lo-axis-.002;if(yTop-yBot<.004)return;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,yTop-yBot,L),footMat);b.position.set(0,(yTop+yBot)/2,(za+zb)/2-z);g.add(b);
    const s=new THREE.Mesh(new THREE.BoxGeometry(w*1.25,.004,L+.004),footMat);s.position.set(0,yBot+.002,(za+zb)/2-z);g.add(s)}
  // Bild des Glases (Laden, Auswahl): schräg von vorne-seitlich, Objektiv rechts
  function picInto(el,id,W,H,alt){if(!ok||typeof SHOPOBJ==='undefined')return false;const d=SPEC[id];if(!d)return false;
    const go=g=>{const u=SHOPOBJ.snapObj('zf_'+id,g,W,H,d.f==='th'?-60:-76,9);SHOPOBJ.imgInto(el,u,alt)};
    if(d.f==='th'){if(typeof SHOP3D==='undefined')return false;SHOP3D.load('__th').then(okk=>{const g=okk&&SHOP3D.thGroup&&SHOP3D.thGroup();if(g)go(g)});return true}
    load(id).then(()=>{const g=preview(id);if(g)go(g)});return true}
  return {ok,ER,SPEC,load,ready,preview,mount,profile,picInto,has:id=>ok&&!!SPEC[id]&&SPEC[id].f!=='th',onReady:f=>cbs.push(f)};
})();
