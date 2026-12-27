'use strict';
// ===================== Treeline-Insel: echte Bäume, Büsche, Gras, Blumen, Steine und Waldboden =====================
// Damit das iPad flüssig bleibt, wird nur gezeichnet, was im Blickfeld liegt und nah genug ist:
// Bäume und Büsche bis 500 m, Felsen bis 140 m, Stümpfe/Äste/Steine bis 75 m, Bodenbewuchs bis 45–90 m.
// Das Nachsortieren passiert, wenn man sich bewegt, dreht oder zoomt.
const ISF={nah:1,types:[],last:{x:1e9,z:1e9,yaw:1e9,fov:0,t:0},on:false,stats:{}};

function isfKitReady(){return typeof GLBA!=='undefined'&&GLBA.ready&&GLBA.useIn&&GLBA.useIn()&&typeof PLANT!=='undefined'&&!!PLANT['Tree-01-1']}

// Waldboden-Textur auf das Inselgelände legen (gleiches Material wie im alten Revier)
function isleGroundMaterial(geo){
  if(typeof groundMaterial!=='function'||typeof FOREST==='undefined'||!FOREST.ready)return null;
  const p=geo.attributes.position,uv=new Float32Array(p.count*2),dirt=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);uv[i*2]=x/2.6;uv[i*2+1]=z/2.6;
    if(y<1.6){dirt[i]=0;continue}
    const fd=forestD(x,z),n2=fbm2(x*.22+40,z*.22),n3=fbm2(x*.5+9,z*.5+21);
    let d=smooth(.58,.72,n3*.6+n2*.4)*.6;                    // offene Stellen auf der Wiese
    d=Math.max(d,smooth(.53,.66,fd)*(.55+.4*smooth(.35,.7,n2))); // Waldboden
    dirt[i]=Math.min(1,d)}
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setAttribute('dirt',new THREE.BufferAttribute(dirt,1));
  return groundMaterial();
}

// Ein „Typ“ = ein Modell mit allen Plätzen auf der Insel. items: [x,z,scale,rotY]
function isfAdd(prims,items,maxD,opt){
  if(!prims||!prims.length||!items.length)return;opt=opt||{};
  const n=items.length,M=new Float32Array(n*16),X=new Float32Array(n),Z=new Float32Array(n);
  items.forEach(([x,z,s,r],i)=>{dummy.position.set(x,heightAt(x,z)+(opt.dy||-.05)*s,z);dummy.rotation.set(opt.tilt?R(-opt.tilt,opt.tilt):0,r,opt.tilt?R(-opt.tilt,opt.tilt):0);
    dummy.scale.set(s,s*(opt.sy?R(opt.sy[0],opt.sy[1]):R(.92,1.08)),s);dummy.updateMatrix();dummy.matrix.toArray(M,i*16);X[i]=x;Z[i]=z});
  const cap=Math.min(n,opt.cap||n),ims=prims.map(p=>{const im=new THREE.InstancedMesh(p.geo,p.mat,cap);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;world.add(im);return im});
  ISF.types.push({name:opt.name||'',ims,M,X,Z,n,cap,maxD2:maxD*maxD,thin:!!opt.thin,t1:opt.t1||0,t2:opt.t2||0});
}

// Platzierung: nutzt die Baumliste von buildIsland ([x,z,'c'|'d'|'b',s])
function isleForestBuild(list){
  if(!isfKitReady())return false;
  ISF.types.length=0;ISF.last.x=1e9;ISF.on=true;
  const TREES=Object.keys(PLANT).filter(n=>/^Tree-/.test(n)),BUSH=['Bush-01','Bush-02','Bush-03','Bush-04','Bush-05'];
  const byName={},add=(n,it)=>{(byName[n]=byName[n]||[]).push(it)};
  const inCl=(x,z)=>ISLE.kanz.some(K=>isleClEll(K.cl,x,z)<1.02);
  const fw=ISLE.kanz[2].cl,inFeld=(x,z)=>isleClEll(fw,x,z)<1.05;
  let tea=0,busch=0;const TEA_MAX=150;treeGrid=new Map();bushGrid=new Map();
  const bgrid=(x,z,r)=>{const key=Math.floor(x/8)+','+Math.floor(z/8);if(!bushGrid.has(key))bushGrid.set(key,[]);bushGrid.get(key).push([x,z,r])};
  const grid=(x,z,r,h)=>{const key=Math.floor(x/8)+','+Math.floor(z/8);if(!treeGrid.has(key))treeGrid.set(key,[]);treeGrid.get(key).push([x,z,r,h])};
  // Sichtkorridor: zwischen Kanzel und Lichtung keine Bäume und Büsche
  const view=ISLE.kanz.map(K=>{const dx=K.cl.x-K.x,dz=K.cl.z-K.z,L=Math.hypot(dx,dz);return {x:K.x,z:K.z,ux:dx/L,uz:dz/L,L}});
  const blocks=(x,z)=>view.some(v=>{const px=x-v.x,pz=z-v.z,t=px*v.ux+pz*v.uz;if(t<-3||t>v.L)return false;const lat=Math.abs(px*v.uz-pz*v.ux);return lat<7+t*.45});
  for(const [x,z,k,s] of list){
    if(blocks(x,z))continue;
    if(k==='b'){if(inFeld(x,z)&&PLANT.Busch&&busch++<14){const sc=R(.8,1.35);add('Busch',[x,z,sc,R(0,6.28)]);bgrid(x,z,1.6*sc)}else{const sc=R(1.1,2.1);add(Math.random()<.14?'Hedge-01':BUSH[RI(0,4)],[x,z,sc,R(0,6.28)]);bgrid(x,z,.75*sc)}continue}
    if(k==='c'&&tea<TEA_MAX&&PLANT.Teebaum_M_LOD2&&Math.random()<.5){const v=Math.random(),t=v<.55?'M':'Y',sc=R(.95,1.3);add('Teebaum_'+t+'_LOD2',[x,z,sc,R(0,6.28)]);tea++;grid(x,z,.18,{A:.8,M:.6,Y:.4}[t]*sc);continue}
    const sc=R(2,2.9)*(s>1.3?1.08:1);add(TREES[RI(0,TREES.length-1)],[x,z,sc,R(0,6.28)]);grid(x,z,.22*sc,sc*.9)}
  // Dickung: rund um die kleine Lichtung dichter Wald mit vielen Büschen (Leopolds Markierung)
  {const K=ISLE.kanz[0],c=K.cl;let nb=0;
   for(let x=c.x-140;x<c.x+140;x+=3.4)for(let z=c.z-120;z<c.z+120;z+=3.4){const px=x+R(-1.5,1.5),pz=z+R(-1.5,1.5),e=isleClEll(c,px,pz);
     if(e<1.06||e>K.ring*.95||blocks(px,pz)||heightAt(px,pz)<2.2||Math.hypot(px-K.x,pz-K.z)<5)continue;
     const pr=.42*(1-smooth(K.ring*.6,K.ring*.95,e))*(.6+.8*fbm(px/18+2,pz/18-5,2));if(Math.random()>pr)continue;
     const sc=R(1.1,2.0);add(Math.random()<.18?'Hedge-01':BUSH[RI(0,4)],[px,pz,sc,R(0,6.28)]);bgrid(px,pz,.75*sc);nb++}
   ISF.dickungBuesche=nb}
  // Bäume bis 500 m (ab 200 m ausgedünnt), Büsche bis 300 m
  for(const [n,items] of Object.entries(byName)){const tree=/^Tree-|^Teebaum/.test(n);isfAdd(PLANT[n],items,tree?500:n==='Busch'?260:240,tree||n==='Busch'?{name:n,thin:true}:{name:n,thin:true,t1:110,t2:170})}

  // Bodenbewuchs: Gras, Blumen, Klee auf Wiesen und Lichtungen, Säume am Waldrand
  const okG=(x,z)=>{const h=heightAt(x,z);if(h<1.9||h>80)return false;if(lodgeFootW(x,z,2))return false;for(const k of ISLE.kanz)if(Math.hypot(x-k.x,z-k.z)<4)return false;return true};
  const cover={},put=(n,x,z,s)=>{(cover[n]=cover[n]||[]).push([x,z,s,R(0,6.28)])};
  const S=ISL*.98;
  for(let x=-S;x<S;x+=2.2)for(let z=-S;z<S;z+=2.2){const px=x+R(-1.1,1.1),pz=z+R(-1.1,1.1);if(!okG(px,pz))continue;const fd=forestD(px,pz);
    if(inCl(px,pz)){if(Math.random()<.4)put('Grass-0'+RI(1,3),px,pz,R(.32,.55));}
    else if(fd<.55){if(Math.random()<.7)put('Grass-0'+RI(1,3),px,pz,R(.5,.85));}
    else if(fd<.62&&Math.random()<.45)put('Grass-0'+(Math.random()<.5?1:3),px,pz,R(.8,1.2));
    else if(Math.random()<.12)put('Grass-0'+(Math.random()<.5?1:3),px,pz,R(.6,1))}
  for(let x=-S;x<S;x+=7)for(let z=-S;z<S;z+=7){const px=x+R(-3,3),pz=z+R(-3,3);if(!okG(px,pz))continue;const fd=forestD(px,pz);
    if(fd<.55&&Math.random()<.3)put(['Flowers-01','Flowers-03','Flowers-01','Flowers-03','Flowers-02','Flowers-04'][RI(0,5)],px,pz,R(.7,1.1));
    if(fd<.6&&Math.random()<.22)put('Clover-0'+RI(1,5),px,pz,R(.8,1.3))}
  for(const [n,items] of Object.entries(cover))isfAdd(PLANT[n],items,/^Grass/.test(n)?90:/^Flowers/.test(n)?70:50,{name:n,dy:-.02});

  // echte Grasbüschel (aus dem alten Revier) im Nahbereich auf den Wiesen
  if(typeof GRAS2!=='undefined'&&GRAS2.ready){const it=GRAS2.types.map(()=>[]);
    // neues Gras (gras2.js): Wiesen dicht, Lichtungen kurz, Waldrand Säume, im Wald nur vereinzelt
    for(let x=-S;x<S;x+=1.5)for(let z=-S;z<S;z+=1.5){const px=x+R(-.75,.75),pz=z+R(-.75,.75);if(!okG(px,pz))continue;const fd=forestD(px,pz),cl=inCl(px,pz);
      const p=cl?.55:fd<.55?.75:fd<.62?.4:.05;if(Math.random()>p)continue;
      const k=cl?GRAS2.pick(['gras_klein','gras_duo','klee','loewenzahn','gras']):fd<.55?GRAS2.pick():GRAS2.pick(['wiese_gross','trocken','trocken_hoch','buschel','kraut']);
      it[k].push([px,pz,GRAS2.scaleOf(k)*(cl?.8:1),R(0,6.28)])}
    GRAS2.types.forEach((T,k)=>isfAdd(T.prims,it[k],GRAS2.distOf(k),{name:'gras2_'+T.name,dy:-.01,sy:[.85,1.15]}))}
  else if(GLBA.grass&&typeof grassClumpGeos==='function'){const geos=grassClumpGeos(),mat=FOREST.grassMat||(FOREST.grassMat=grassMatG()),it=geos.map(()=>[]);
    for(let x=-S;x<S;x+=2.6)for(let z=-S;z<S;z+=2.6){const px=x+R(-1.2,1.2),pz=z+R(-1.2,1.2);if(!okG(px,pz))continue;const fd=forestD(px,pz),cl=inCl(px,pz);if(Math.random()>(cl?.16:fd<.55?.62:fd<.62?.3:.06))continue;it[RI(0,geos.length-1)].push([px,pz,cl?R(.55,.8):R(.85,1.4),R(0,6.28)])}
    geos.forEach((g,k)=>isfAdd([{geo:g,mat}],it[k],40,{name:'grasbueschel',dy:0,sy:[.85,1.15]}))}

  // Waldboden-Requisiten: Baumstümpfe, Felsen, Steine, Äste, Kiesel
  if(typeof FOREST!=='undefined'&&FOREST.ready&&FOREST.props){
    if(!FOREST.mats)FOREST.mats={stone:propMat('stone','A'),stoneC:propMat('stone','C'),wood:propMat('wood')};
    const P={stump1:[],stump2:[],rock:[],stones:[],branch1:[],branch2:[]},peb=[];
    for(let i=0,t=0;t<60000&&i<2600;t++){const a=R(0,6.28),r=Math.sqrt(Math.random())*S,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okG(x,z))continue;const fd=forestD(x,z);
      if(fd>.55){const v=Math.random();const k=v<.17?'stump1':v<.34?'stump2':v<.52?'rock':v<.6?'stones':v<.8?'branch1':'branch2';
        if(Math.random()<(fd>.64?.9:.45)){P[k].push([x,z,k==='rock'?R(.7,1.6):k==='stones'?R(.5,.8):R(.7,1.3),R(0,6.28)]);i++}}
      else if(Math.random()<.04){P[Math.random()<.7?'rock':'stones'].push([x,z,R(.3,.8),R(0,6.28)]);i++}}
    // Kiesel um Lodge und auf den Kanzel-Lichtungen
    if(!FOREST.pebble)FOREST.pebble=pebbleGeo();
    const pebAt=(cx,cz,rx,rz,n)=>{for(let i=0;i<n;i++){const a=R(0,6.28),r=Math.sqrt(Math.random()),x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;if(!okG(x,z))continue;const cl=Math.random()<.35,m=cl?RI(3,6):1;
      for(let j=0;j<m;j++)peb.push([x+(cl?R(-.6,.6):0),z+(cl?R(-.6,.6):0),R(.04,.16)*(Math.random()<.12?2.2:1),R(0,6.28)])}};
    pebAt(ISLE.lodge.x,ISLE.lodge.z,ISLE.lodge.r,ISLE.lodge.r,260);for(const k of ISLE.kanz)pebAt(k.cl.x,k.cl.z,k.cl.rx,k.cl.rz,Math.min(320,Math.round(k.cl.rx*2.4)));
    isfAdd([{geo:FOREST.pebble,mat:FOREST.mats.stoneC}],peb,60,{name:'kiesel',dy:-.12,tilt:.3,sy:[1,1]});
    for(const [k,list] of Object.entries(P)){const pr=FOREST.props[k];if(!pr||!list.length)continue;
      const mat=k.startsWith('rock')?FOREST.mats.stone:k==='stones'?FOREST.mats.stoneC:FOREST.mats.wood;
      isfAdd([{geo:pr.geo,mat}],list,k.startsWith('rock')?140:75,{name:k,dy:-.06,tilt:.05,sy:[.9,1.1]})}
  }
  ISF.stats={typen:ISF.types.length,plaetze:ISF.types.reduce((a,t)=>a+t.n,0),tee:tea};
  return true;
}
let lodgeFootW=(x,z,m)=>{const L=ISLE.lodge,lx=x-L.x,lz=z-L.z;return lx>-7.7-m&&lx<5.1+m&&lz>-4.25-m&&lz<4.65+m+1.5};

// Nachsortieren: nur Sichtbares in die Instanzen schreiben
// „Flüssig“ (12/2026): (1) Zum Grafikkarten-Speicher geht nur der benutzte Teil des Puffers (updateRange) – vorher jedes Mal alle Plätze (rund 19 MB je Nachsortieren),
// (2) beim Autofahren weniger weit gezeichnet und seltener nachsortiert (nur dann; zu Fuß bleibt alles wie vorher).
const ISF_FAHR={baum:340,thin1:115,thin2:200,boden:.6,schritt:7,dreh:.16};
const isfFahrt=()=>typeof FZ!=='undefined'&&!!FZ.driving;
function isfUpdate(force){
  if(!ISF.on||!ISF.types.length)return;
  const cx=cam.position.x,cz=cam.position.z,L=ISF.last,now=performance.now(),fahr=isfFahrt();
  const moved=Math.hypot(cx-L.x,cz-L.z),dy=Math.abs(Math.atan2(Math.sin(yaw-L.yaw),Math.cos(yaw-L.yaw)));
  if(L.fahr!==fahr)force=true;
  if(!force&&moved<(fahr?ISF_FAHR.schritt:4)&&dy<(fahr?ISF_FAHR.dreh:.09)&&Math.abs(cam.fov-L.fov)<.5&&now-L.t<(fahr?1400:700))return;
  L.x=cx;L.z=cz;L.yaw=yaw;L.fov=cam.fov;L.t=now;L.fahr=fahr;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),halfV=cam.fov*Math.PI/360,halfH=Math.atan(Math.tan(halfV)*(cam.aspect||1.5)),thr=Math.cos(Math.min(Math.PI,halfH+.22));
  // im Zielfernrohr/Fernglas (enges Sichtfeld) weiter weg weniger ausdünnen
  const zoom=cam.fov<35,T1=fahr?ISF_FAHR.thin1**2:(zoom?300:165)**2,T2=fahr?ISF_FAHR.thin2**2:(zoom?420:290)**2;
  let drawn=0,tris=0;
  for(const t of ISF.types){const {X,Z,M,n,cap,ims,thin}=t;let k=0;const A1=t.t1?(t.t1*(zoom?1.5:1))**2:T1,A2=t.t2?(t.t2*(zoom?1.5:1))**2:T2;const arrs=ims.map(im=>im.instanceMatrix.array);
    let maxD2=t.maxD2;if(t.baum===undefined)t.baum=/^Tree-|^Teebaum|^Busch|^Bush-|^Hedge/.test(t.name);if(!t.baum)maxD2*=ISF.nah*ISF.nah;   // nur Bodenbewuchs, Bäume und Büsche (Deckung) bleiben
    if(fahr){maxD2=t.baum?Math.min(maxD2,ISF_FAHR.baum**2):maxD2*ISF_FAHR.boden**2}
    for(let i=0;i<n&&k<cap;i++){const dx=X[i]-cx,dz=Z[i]-cz,d2=dx*dx+dz*dz;if(d2>maxD2)continue;
      if(thin&&d2>A1&&(d2>A2?i%3:i%2))continue;
      if(d2>196){const d=Math.sqrt(d2);if(dx*fx+dz*fz<thr*d)continue}
      const o=i*16,w=k*16;for(const a of arrs)a.set(M.subarray(o,o+16),w);k++}
    for(const im of ims){im.count=k;const at=im.instanceMatrix;at.needsUpdate=true;at.updateRange.offset=0;at.updateRange.count=Math.max(16,k*16);const g=im.geometry;tris+=k*((g.index?g.index.count:g.attributes.position.count)/3)}
    drawn+=k}
  ISF.stats.sichtbar=drawn;ISF.stats.dreiecke=Math.round(tris);
}
// Revierwechsel: Streaming nur auf der Insel
{const _bw=buildWorld;buildWorld=function(k){ISF.on=false;ISF.types.length=0;return _bw.apply(this,arguments)}}
(function isfLoop(){try{if(typeof isIsle==='function'&&isIsle()){const inL=typeof LODGE!=='undefined'&&LODGE.in;
  if(inL&&!ISF.hidden){for(const t of ISF.types)for(const im of t.ims)im.count=0;ISF.hidden=true}
  else if(!inL){if(ISF.hidden){ISF.hidden=false;isfUpdate(true)}else isfUpdate(false)}}}catch(e){}requestAnimationFrame(isfLoop)})();
