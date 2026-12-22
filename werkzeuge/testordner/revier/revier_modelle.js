'use strict';
// ===================== Revier (Test) 2/4: selbst gebaute 3D-Modelle – NUR im Testordner =====================
// Häuser (4 Grundformen), Zäune, Laternen, Autos ohne Marke, Ortsschild, Leitpfosten, Grenzpfähle, Reviertafel, Jagdhütte, Feldfrüchte.
// Alles aus Formen im Code, keine Modelldateien. Der Baukasten sammelt Teile je Material in EINER Fläche (wenige Zeichenaufrufe).
// Global nur REVIER.M (kein eigener Name).
REVIER.M=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),MX=()=>new THREE.Matrix4();
const lage=(x,y,z,ry,rx,rz)=>MX().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),V(1,1,1));
// ---------- Baukasten ----------
function kasten(){const T={},st=[MX()];const c=new THREE.Color(),p=V(),n=V(),nm=new THREE.Matrix3();
  const o={
    in(m,f){st.push(st[st.length-1].clone().multiply(m));f();st.pop()},
    add(mat,g,farbe,m,hell){const q=T[mat]||(T[mat]={p:[],n:[],c:[],u:[]}),W=m?st[st.length-1].clone().multiply(m):st[st.length-1];nm.getNormalMatrix(W);if(!g.attributes.normal)g.computeVertexNormals();
      const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,ix=g.index,k=ix?ix.count:P.count;c.set(farbe);if(hell)c.multiplyScalar(hell);
      for(let i=0;i<k;i++){const j=ix?ix.getX(i):i;p.fromBufferAttribute(P,j).applyMatrix4(W);n.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();q.p.push(p.x,p.y,p.z);q.n.push(n.x,n.y,n.z);q.c.push(c.r,c.g,c.b);
        if(U)q.u.push(U.getX(j),U.getY(j));else if(Math.abs(n.y)>.7)q.u.push(p.x,p.z);else q.u.push(p.x+p.z,p.y)}return o},
    box(mat,w,h,d,x,y,z,f,ry,rx,rz,fase){return o.add(mat,fase===0?new THREE.BoxGeometry(w,h,d):fbox(w,h,d,fase||Math.min(.03,Math.min(w,h,d)*.22)),f,lage(x,y,z,ry,rx,rz))},
    roll(mat,r1,r2,h,x,y,z,f,seg,rx,rz,ry){return o.add(mat,new THREE.CylinderGeometry(r1,r2,h,seg||8,1),f,lage(x,y,z,ry,rx,rz))},
    // ebenes Vieleck (Punkte gegen den Uhrzeigersinn von außen), uv: Funktion Punkt → [u,v]
    flaeche(mat,pts,f,uv){const a=[],u=[],nn=V().subVectors(pts[1],pts[0]).cross(V().subVectors(pts[2],pts[0])).normalize(),no=[];
      for(let i=1;i+1<pts.length;i++)for(const q of [pts[0],pts[i],pts[i+1]]){a.push(q.x,q.y,q.z);no.push(nn.x,nn.y,nn.z);const w=uv?uv(q):[q.x+q.z,q.y];u.push(w[0],w[1])}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return o.add(mat,g,f)},
    geos(){const r={};for(const k in T){const q=T[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));g.computeBoundingSphere();r[k]=g}return r},
    gruppe(schatten){const G=new THREE.Group(),g=o.geos();for(const k in g){const m=new THREE.Mesh(g[k],MAT[k]);m.castShadow=!!schatten;m.receiveShadow=true;G.add(m)}return G}};
  return o}
// Quader mit abgeschrägten Kanten
function fbox(w,h,d,f){const H=[w/2,h/2,d/2],a=[],tri=(A,B,C,rn)=>{const n=V().subVectors(B,A).cross(V().subVectors(C,A));if(n.dot(rn)<0)a.push(...A.toArray(),...C.toArray(),...B.toArray());else a.push(...A.toArray(),...B.toArray(),...C.toArray())};
  const P=(ax,s)=>{const v=[0,0,0];for(let i=0;i<3;i++)v[i]=s[i]*(H[i]-(i===ax?0:f));return V(v[0],v[1],v[2])},S=[-1,1];
  for(let ax=0;ax<3;ax++){const b=(ax+1)%3,c=(ax+2)%3;for(const s of S){const q=(i,j)=>{const t=[0,0,0];t[ax]=s;t[b]=i;t[c]=j;return P(ax,t)},rn=V(ax===0?s:0,ax===1?s:0,ax===2?s:0);tri(q(-1,-1),q(1,-1),q(1,1),rn);tri(q(-1,-1),q(1,1),q(-1,1),rn)}
    for(const sb of S)for(const sc of S){const t=e=>{const v=[0,0,0];v[ax]=e;v[b]=sb;v[c]=sc;return v},rn=V(...t(0));tri(P(b,t(-1)),P(b,t(1)),P(c,t(1)),rn);tri(P(b,t(-1)),P(c,t(1)),P(c,t(-1)),rn)}}
  for(const x of S)for(const y of S)for(const z of S)tri(P(0,[x,y,z]),P(1,[x,y,z]),P(2,[x,y,z]),V(x,y,z));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g}
// ---------- Texturen (gezeichnet, kachelbar) ----------
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(rep)t.repeat.set(rep[0],rep[1]);return t}
const rnd=REVIER.zufall(4711),g8=v=>'rgb('+(v|0)+','+(v|0)+','+(v|0)+')';
const T={
  putz:tex(128,128,(x,w,h)=>{x.fillStyle=g8(236);x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=g8(214+rnd()*41);x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}},[.5,.5]),
  // Dachziegel: je 0,25 × 0,33 m, 4 × 4 Stück je Kachel
  ziegel:tex(256,256,(x,w,h)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=i*64,Y=j*64,s=.86+rnd()*.14,q=x.createLinearGradient(X,0,X+64,0);for(const [t,v] of [[0,120],[.12,205],[.42,250],[.72,215],[.9,150],[1,96]])q.addColorStop(t,g8(v*s));x.fillStyle=q;x.fillRect(X,Y,64,64);
    const y=x.createLinearGradient(0,Y,0,Y+64);y.addColorStop(0,'rgba(0,0,0,.6)');y.addColorStop(.16,'rgba(0,0,0,.12)');y.addColorStop(.85,'rgba(255,255,255,.1)');y.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=y;x.fillRect(X,Y,64,64)}},[1,1]),
  holz:tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const Y=i*32,b=175+rnd()*60;x.fillStyle=g8(b);x.fillRect(0,Y,w,32);for(let k=0;k<26;k++){x.strokeStyle='rgba(0,0,0,'+(.05+rnd()*.13)+')';x.lineWidth=.6+rnd();const y=Y+3+rnd()*27;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+rnd()*4-2,170,y+rnd()*4-2,256,y);x.stroke()}
      const q=x.createLinearGradient(0,Y,0,Y+32);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(.12,'rgba(255,255,255,.12)');q.addColorStop(.8,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=q;x.fillRect(0,Y,w,32)}},[.5,.62]),
  schindel:tex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){let X=-rnd()*30;while(X<w){const B=22+rnd()*20,s=.7+rnd()*.3;x.fillStyle=g8(230*s);x.fillRect(X,j*32,B,32);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X,j*32,1.6,32);X+=B}const q=x.createLinearGradient(0,j*32,0,j*32+32);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(.25,'rgba(0,0,0,.1)');q.addColorStop(1,'rgba(255,255,255,.12)');x.fillStyle=q;x.fillRect(0,j*32,w,32)}},[.5,.6]),
  asphalt:tex(256,256,(x,w,h)=>{x.fillStyle='#4c4d4e';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=55+rnd()*60;x.fillStyle='rgba('+(v|0)+','+(v|0)+','+(v|0)+',.6)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*1.6,1+rnd()*1.6)}x.strokeStyle='rgba(28,28,28,.6)';for(let i=0;i<4;i++){x.lineWidth=1+rnd();x.beginPath();let a=rnd()*w,b=rnd()*h;x.moveTo(a,b);for(let k=0;k<6;k++){a+=rnd()*40-20;b+=rnd()*40-20;x.lineTo(a,b)}x.stroke()}}),
  // Böden der Felder: u längs der Reihe, v quer. 1 Kachel = 3 m
  acker:tex(256,256,(x,w,h)=>{x.fillStyle='#6a5138';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const q=x.createLinearGradient(0,i*32,0,i*32+32);q.addColorStop(0,'rgba(24,16,9,.6)');q.addColorStop(.4,'rgba(150,118,84,.35)');q.addColorStop(.65,'rgba(120,92,62,.2)');q.addColorStop(1,'rgba(24,16,9,.6)');x.fillStyle=q;x.fillRect(0,i*32,w,32)}
    for(let i=0;i<2200;i++){const v=rnd();x.fillStyle=v<.5?'rgba(40,28,17,.4)':'rgba(160,130,96,.3)';const r=1+rnd()*4;x.beginPath();x.ellipse(rnd()*w,rnd()*h,r*1.3,r,rnd()*3,0,6.3);x.fill()}}),
  stoppel:tex(256,256,(x,w,h)=>{x.fillStyle='#8f7748';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.strokeStyle='rgba('+(150+rnd()*85|0)+','+(125+rnd()*70|0)+','+(66+rnd()*50|0)+',.7)';x.lineWidth=1+rnd();const a=rnd()*w,b=rnd()*h,an=(rnd()-.5)*1.4;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(an)*13,b+Math.sin(an)*13);x.stroke()}
    for(let i=0;i<16;i++){x.fillStyle='rgba(70,52,28,.38)';x.fillRect(0,i*16,w,7);for(let k=0;k<44;k++){x.fillStyle='rgba(232,205,140,.85)';x.fillRect(rnd()*w,i*16+8+rnd()*4,2,3)}}}),
  saat:tex(256,256,(x,w,h)=>{x.fillStyle='#655137';x.fillRect(0,0,w,h);for(let i=0;i<1600;i++){x.fillStyle=rnd()<.5?'rgba(40,28,17,.35)':'rgba(150,122,88,.3)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*3)}
    for(let i=0;i<8;i++)for(let k=0;k<150;k++){x.strokeStyle='rgba('+(66+rnd()*50|0)+','+(104+rnd()*55|0)+','+(34+rnd()*28|0)+',.85)';x.lineWidth=1.5+rnd()*1.5;const a=rnd()*w,b=i*32+16+(rnd()-.5)*11;x.beginPath();x.moveTo(a,b);x.lineTo(a+(rnd()-.5)*10,b+(rnd()-.5)*12);x.stroke()}}),
  weg:tex(256,256,(x,w,h)=>{x.fillStyle='#857153';x.fillRect(0,0,w,h);for(let i=0;i<4200;i++){const v=rnd();x.fillStyle=v<.4?'rgba(80,64,44,.4)':v<.8?'rgba(178,160,128,.45)':'rgba(120,118,112,.6)';const r=.6+rnd()*2.2;x.beginPath();x.arc(rnd()*w,rnd()*h,r,0,6.3);x.fill()}})};
// ---------- Materialien ----------
const S=(o)=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.92,metalness:0},o));
const MAT={putz:S({map:T.putz}),ziegel:S({map:T.ziegel,roughness:.78}),matt:S({side:THREE.DoubleSide}),holz:S({map:T.holz}),schindel:S({map:T.schindel}),
  glas:S({roughness:.12,metalness:.25}),licht:S({roughness:.3,emissive:0xffc070,emissiveIntensity:0}),lack:S({roughness:.28,metalness:.15}),blech:S({roughness:.45,metalness:.45,side:THREE.DoubleSide})};
if(typeof window!=='undefined')window.addEventListener('load',()=>{try{for(const k of ['putz','ziegel','matt','holz','schindel','lack'])JL.patch(MAT[k],'s')}catch(e){}});
// ---------- Fenster und Türen (Ursprung = Mitte unten auf der Wandfläche, +z zeigt nach außen) ----------
const WEISS=0xeceae4;
function fenster(b,x,y,w,h,o){o=o||{};const f=o.rahmen||WEISS,t=.075,an=o.an;b.in(lage(x,y,0),()=>{
  b.box(an?'licht':'glas',w-.08,h-.08,.03,0,h/2,.012,an?0x6a5a42:0x27333c,0,0,0,0);
  b.box('matt',t,h,.09,-w/2+t/2,h/2,.03,f);b.box('matt',t,h,.09,w/2-t/2,h/2,.03,f);b.box('matt',w,t,.09,0,t/2,.03,f);b.box('matt',w,t,.09,0,h-t/2,.03,f);
  if(w>.9)b.box('matt',.055,h-.1,.07,0,h/2,.03,f);if(o.sprosse)b.box('matt',w-.1,.045,.06,0,h*.62,.03,f);
  b.box('matt',w+.18,.05,.2,0,-.03,.07,o.bank||0xb9b6ae);
  if(o.laden)for(const s of [-1,1]){b.box('holz',w*.5,h+.04,.045,s*(w*.76),h/2,.035,o.laden);b.box('matt',w*.42,.05,.02,s*(w*.76),h*.25,.065,o.laden,0,0,0,0);b.box('matt',w*.42,.05,.02,s*(w*.76),h*.75,.065,o.laden,0,0,0,0)}
  else if(o.kasten)b.box('matt',w+.06,.17,.07,0,h+.06,.02,f)})}
function tuer(b,x,y,o){o=o||{};const f=o.farbe||0x5a3a28,r=o.rahmen||WEISS;b.in(lage(x,y,0),()=>{b.box('matt',.98,2.08,.07,0,1.04,.03,f);b.box(o.an?'licht':'glas',.24,1.2,.03,.16,1.25,.07,o.an?0x6a5a42:0x2a363e,0,0,0,0);
  b.box('matt',.1,2.2,.13,-.54,1.1,.03,r);b.box('matt',.1,2.2,.13,.54,1.1,.03,r);b.box('matt',1.18,.1,.13,0,2.17,.03,r);b.roll('blech',.017,.017,.5,-.34,1.1,.12,0xcfd2d4,8);
  b.box('matt',1.7,.16,1.15,0,-.08,.6,0xa7a49c);b.box('matt',2.0,.15,.4,0,-.22,1.28,0x9c998f);
  if(o.dach){b.box(o.dach===1?'schindel':'ziegel',1.95,.07,1.25,0,2.6,.62,o.dachF||0x8a4a34,0,.28);for(const s of [-1,1])b.box('matt',.07,.07,1.1,s*.8,2.22,.42,r,0,-.5)}})}
// ---------- Dach: Sattel (kr=1), Krüppelwalm (0<kr<1), Walm (kr=0). First längs x ----------
function dach(b,W,D,y0,neig,o){o=o||{};const ue=o.ue==null?.55:o.ue,ug=o.ug==null?.45:o.ug,tn=Math.tan(neig),Z=D/2+ue,X=W/2+ug,ye=y0-ue*tn,yr=y0+D/2*tn,kr=o.kr==null?1:o.kr,yk=ye+(yr-ye)*kr,zk=(yr-yk)/tn,nh=kr===0?neig:.95,xr=kr===1?X:Math.max(.4,X-(yr-yk)/Math.tan(nh)),F=o.farbe||0x9a4f38,mat=o.mat||'ziegel',cs=Math.cos(neig),dk=.15,U=.25*4,Vv=.33*4;
  const un=o.unter||0xd9d3c6,flaeche=(p,rich)=>{const u=rich==='x'?(q=>[q.x/U,(Z-Math.abs(q.z))/cs/Vv]):(q=>[q.z/U,(q.y-ye)/Math.sin(nh)/Vv]);b.flaeche(mat,p,F,u);b.flaeche('matt',p.slice().reverse().map(q=>V(q.x,q.y-dk,q.z)),un)};
  for(const s of [1,-1]){const p=[V(-X,ye,Z*s),V(X,ye,Z*s)];if(kr>0&&kr<1)p.push(V(X,yk,zk*s));p.push(V(xr,yr,0),V(-xr,yr,0));if(kr>0&&kr<1)p.push(V(-X,yk,zk*s));if(s<0)p.reverse();flaeche(p,'x');
    // Traufbrett, Regenrinne, Fallrohre
    b.box('matt',X*2,.17,.035,0,ye-dk/2,Z*s,un,0,0,0,0);
    b.add('blech',new THREE.CylinderGeometry(.075,.075,X*2+.04,8,1,true,0,Math.PI),0xa9adb0,lage(0,ye-.03,(Z+.075)*s,0,s>0?0:Math.PI,Math.PI/2).multiply(lage(0,0,0,s>0?Math.PI/2*3:Math.PI/2*3)));
    for(const q of [-1,1]){const xx=q*(W/2-.12);b.roll('blech',.045,.045,ye-.4,xx,(ye-.4)/2+.05,(D/2+.07)*s,0xa9adb0,7);b.roll('blech',.045,.045,ue+.12,xx,ye-.27,(D/2+.07+ue/2)*s,0xa9adb0,7,s*(Math.PI/2-.55))}}
  if(kr<1)for(const s of [1,-1]){const p=[V(X*s,yk,zk),V(X*s,yk,-zk),V(xr*s,yr,0)];if(s<0)p.reverse();flaeche(p,'z');
    if(kr===0){b.box('matt',.035,.17,Z*2,X*s,ye-dk/2,0,un,0,0,0,0);b.add('blech',new THREE.CylinderGeometry(.075,.075,Z*2,8,1,true,0,Math.PI),0xa9adb0,lage((X+.075)*s,ye-.03,0,0,Math.PI/2).multiply(lage(0,0,0,Math.PI/2)))}
    // Gratziegel
    for(const q of [1,-1]){const A=V(X*s,yk,zk*q),B=V(xr*s,yr,0),L=A.distanceTo(B),m=MX().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()),V(1,1,1));b.add('matt',new THREE.CylinderGeometry(.1,.1,L,7),F,m,.62)}}
  // Ortgang (Giebelbretter)
  if(kr>0)for(const s of [1,-1])for(const q of [1,-1]){const A=V(X*s,ye-dk/2,Z*q),B=V(X*s,yk-dk/2,zk*q),L=A.distanceTo(B),m=MX().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()),V(1,1,1));b.add('matt',fbox(.05,L,.2,.01),un,m)}
  b.roll('matt',.115,.115,xr*2,0,yr+.01,0,new THREE.Color(F).multiplyScalar(.62).getHex(),8,0,Math.PI/2);
  const n=Math.round(xr*2/.42);for(let i=0;i<n;i++)b.roll('matt',.128,.128,.05,-xr+(i+.5)*xr*2/n,yr+.012,0,new THREE.Color(F).multiplyScalar(.52).getHex(),8,0,Math.PI/2);
  return {ye,yr,yk,zk,xr,hoehe:z=>y0+(D/2-Math.abs(z))*tn}}
// Giebelwand passend zum Dach
function giebel(b,W,D,y0,neig,d,f,mat){const tn=Math.tan(neig),yo=Math.min(d.yk,d.yr)-.08,z=Math.max(.06,(d.yr-yo-.0)/tn-.1);for(const s of [1,-1]){const p=[V(W/2*s,y0,D/2),V(W/2*s,y0,-D/2),V(W/2*s,yo,-z),V(W/2*s,yo,z)];if(s<0)p.reverse();b.flaeche(mat||'putz',p,f)}}
function schornstein(b,x,y,z,h,f){b.box('putz',.55,h,.55,x,y+h/2,z,f||0x9b5b45);b.box('matt',.72,.1,.72,x,y+h+.03,z,0x8f8c84);b.roll('matt',.1,.13,.32,x,y+h+.22,z,0x6e4a3a,9);b.box('blech',.7,.05,.7,x,y+.12,z,0x7c8083)}
function gaube(b,x,yb,zf,w,h,neig,d,f,df,an){// zf: Vorderkante, d.hoehe(z) = Dachhöhe
  const tz=(yb+h+w*.35-d.hoehe(0))/-Math.tan(neig),lt=zf+.2;b.in(lage(x,yb,zf),()=>{b.box('putz',w,h,lt,0,h/2,-lt/2,f,0,0,0,0);fenster(b,0,.32,w*.72,h-.42,{an,sprosse:1});
    const y0=h,W2=w/2+.18,H=w*.42,L=lt+.3;for(const s of [1,-1]){const p=[V(W2*s,y0-.1,.28),V(W2*s,y0-.1,-L),V(0,y0+H,-L),V(0,y0+H,.28)];if(s<0)p.reverse();b.flaeche('ziegel',p,df,q=>[q.z,Math.hypot(W2-Math.abs(q.x),q.y-y0+.1)/1.32]);b.flaeche('matt',p.slice().reverse().map(q=>V(q.x,q.y-.09,q.z)),WEISS)}
    b.flaeche('putz',[V(-w/2,y0,0),V(w/2,y0,0),V(0,y0+w/2*(H+.1)/W2-.05,0)],f);b.roll('matt',.08,.08,L+.28,0,y0+H,-L/2+.14,new THREE.Color(df).multiplyScalar(.6).getHex(),7,Math.PI/2)})}
// Wand-Seiten: v = Straße (+z), h = Garten (−z), l/r = Seiten
const seite=(W,D)=>({v:lage(0,0,D/2),h:lage(0,0,-D/2,Math.PI),r:lage(W/2,0,0,Math.PI/2),l:lage(-W/2,0,0,-Math.PI/2)});
function sockelWand(b,W,D,h,f){b.box('putz',W,h,D,0,h/2,0,f,0,0,0,0);b.box('putz',W+.08,.75,D+.08,0,.07,0,0x8d8a84,0,0,0,.02)}
// ---------- Vier Grundformen ----------
const HAUS=[
  // 0: Einfamilienhaus, Satteldach, zwei Gauben
  (b,c,r)=>{const W=11.2,D=8.6,h=3.15,n=.77,S=seite(W,D),an=()=>r()<.55;sockelWand(b,W,D,h,c.wand);const d=dach(b,W,D,h,n,{farbe:c.dach});giebel(b,W,D,h,n,d,c.wand);
    b.in(S.v,()=>{tuer(b,-.6,.42,{farbe:c.tuer,dach:2,dachF:c.dach,an:an()});for(const x of [-4,-2.6,2.1,4])fenster(b,x,1.02,1.15,1.35,{laden:x<-3||x>3?null:null,kasten:1,an:an()})});
    b.in(S.h,()=>{fenster(b,-3.4,1.02,1.2,1.35,{kasten:1,an:an()});fenster(b,.4,.45,2.3,2.15,{kasten:1,an:an()});fenster(b,3.7,1.02,1.2,1.35,{kasten:1,an:an()})});
    for(const k of ['l','r'])b.in(S[k],()=>{fenster(b,-2,1.02,1.1,1.3,{kasten:1,an:an()});fenster(b,1.7,1.02,1.1,1.3,{kasten:1,an:an()});fenster(b,0,4.1,1.3,1.25,{sprosse:1,an:an()})});
    for(const x of [-2.7,2.7]){gaube(b,x,4.0,2.9,1.7,1.35,n,d,c.wand,c.dach,an())}
    schornstein(b,3.6,5.6,-.9,2.0,0x9b5b45);b.box('matt',4.6,.14,3.2,.4,.3,-D/2-1.6,0xb3a999);return {W,D}},
  // 1: Bungalow mit Walmdach und Doppelgarage
  (b,c,r)=>{const W=13.2,D=9.2,h=2.85,n=.44,S=seite(W,D),an=()=>r()<.55;sockelWand(b,W,D,h,c.wand);dach(b,W,D,h,n,{farbe:c.dach,kr:0,ue:.75,ug:.75});
    b.in(S.v,()=>{tuer(b,1.2,.42,{farbe:c.tuer,an:an()});for(const [x,w] of [[-5,1.2],[-2.6,2.2],[4.1,2.2]])fenster(b,x,.98,w,1.3,{kasten:1,an:an()})});
    b.in(S.h,()=>{fenster(b,-3.8,.45,2.6,2.05,{kasten:1,an:an()});fenster(b,.2,.98,1.3,1.3,{kasten:1,an:an()});fenster(b,4,.98,1.8,1.3,{kasten:1,an:an()})});
    for(const k of ['l','r'])b.in(S[k],()=>{fenster(b,-2,.98,1.2,1.3,{kasten:1,an:an()});fenster(b,2,.98,1.2,1.3,{kasten:1,an:an()})});
    schornstein(b,-2,3.9,-.4,1.5,0xa9a49a);b.box('matt',5.4,.14,3.4,3.6,.3,-D/2-1.7,0xb7aea0);
    // überdachte Terrasse
    for(const x of [1.2,6])b.box('matt',.14,2.5,.14,x,1.35,-D/2-3.1,0x6b4a30);b.box('matt',5.2,.14,.14,3.6,2.6,-D/2-3.1,0x6b4a30);for(let i=0;i<9;i++)b.box('matt',.07,.12,3.3,1.2+i*.6,2.7,-D/2-1.6,0x6b4a30,0,-.05);return {W,D}},
  // 2: zweigeschossiges Haus mit Zeltdach und Balkon
  (b,c,r)=>{const W=9.6,D=9.0,h=5.75,n=.42,S=seite(W,D),an=()=>r()<.5;sockelWand(b,W,D,h,c.wand);dach(b,W,D,h,n,{farbe:c.dach,kr:0,ue:.7,ug:.7});b.box('matt',W+.1,.12,D+.1,0,3.02,0,WEISS,0,0,0,.02);
    b.in(S.v,()=>{tuer(b,0,.42,{farbe:c.tuer,dach:2,dachF:c.dach,an:an()});for(const x of [-3.1,3.1])fenster(b,x,1.0,1.35,1.4,{sprosse:1,laden:c.laden,an:an()});for(const x of [-3.1,0,3.1])fenster(b,x,3.85,1.25,1.3,{sprosse:1,laden:c.laden,an:an()})});
    b.in(S.h,()=>{fenster(b,-2.6,.45,2.4,2.1,{an:an()});fenster(b,2.6,1.0,1.35,1.4,{sprosse:1,an:an()});fenster(b,-2.6,3.4,2.2,2.0,{an:an()});fenster(b,2.6,3.85,1.25,1.3,{sprosse:1,an:an()});
      b.box('matt',4.2,.16,1.5,-2.6,3.2,.75,0xc9c5bb);for(let i=0;i<=16;i++)b.box('matt',.035,.92,.035,-4.6+i*.25,3.76,1.42,0x4a4e50,0,0,0,0);b.box('matt',4.15,.06,.07,-2.6,4.25,1.42,0x4a4e50);for(const x of [-4.62,-.58]){b.box('matt',.07,.06,1.4,x,4.25,.72,0x4a4e50);for(let i=0;i<5;i++)b.box('matt',.035,.92,.035,x,3.76,.2+i*.27,0x4a4e50,0,0,0,0);b.box('matt',.15,2.95,.15,x,1.6,1.35,0xc9c5bb)}});
    for(const k of ['l','r'])b.in(S[k],()=>{for(const x of [-2.2,2.2]){fenster(b,x,1.0,1.1,1.35,{sprosse:1,an:an()});fenster(b,x,3.85,1.1,1.25,{sprosse:1,an:an()})}});schornstein(b,2.2,6.7,1.4,1.7,0x9b5b45);return {W,D}},
  // 3: Fachwerk-Bauernhaus, Krüppelwalm, Giebel mit Balken
  (b,c,r)=>{const W=13.6,D=8.8,h=3.0,n=.87,S=seite(W,D),an=()=>r()<.55,H=c.balken||0x4a2f20;sockelWand(b,W,D,h,c.wand);const d=dach(b,W,D,h,n,{farbe:c.dach,kr:.62,ue:.6,ug:.5,unter:0x6b4a30});giebel(b,W,D,h,n,d,c.wand);
    const balken=(L,oben)=>{const N=Math.round(L/1.35);for(let i=0;i<=N;i++)b.box('matt',.17,2.5,.07,-L/2+i*L/N+(i?i===N?-.085:0:.085),1.7,.015,H);for(const y of [.52,1.75,2.92])b.box('matt',L,.17,.075,0,y,.017,H);for(const s of [-1,1])b.box('matt',.14,1.75,.06,s*(L/2-.72),2.32,.012,H,0,0,s*.72)};
    b.in(S.v,()=>{balken(W);tuer(b,.4,.42,{farbe:c.tuer,rahmen:H,an:an()});for(const x of [-5.4,-3.2,2.9,5.2])fenster(b,x,.98,1.0,1.2,{sprosse:1,laden:c.laden,an:an()})});
    b.in(S.h,()=>{balken(W);for(const x of [-4.6,-1.4,1.8,4.8])fenster(b,x,.98,1.05,1.2,{sprosse:1,an:an()})});
    for(const k of ['l','r'])b.in(S[k],()=>{balken(D);for(const x of [-2,2])fenster(b,x,.98,1.0,1.2,{sprosse:1,an:an()});fenster(b,-1.1,3.75,.95,1.15,{sprosse:1,an:an()});fenster(b,1.1,3.75,.95,1.15,{sprosse:1,an:an()});
      for(const x of [0,-2.1,2.1])b.box('matt',.17,x?1.9:2.9,.07,x,x?3.85:4.3,.015,H);b.box('matt',5.4,.17,.075,0,5.12,.017,H)});
    schornstein(b,-1.6,6.9,.3,1.5,0x8d4e3a);return {W,D}}];
const FARBEN=[{wand:0xf0e6cf,dach:0xa3523a,tuer:0x3f5a48,laden:0x4d6b56},{wand:0xe9e9e4,dach:0x4b4d52,tuer:0x7a2f2a,laden:0x5b6a78},{wand:0xe8c98c,dach:0x8f4331,tuer:0x5a3a28,laden:0x7a4a30},{wand:0xf2ede1,dach:0x9a4a34,tuer:0x2f4d5e,laden:0x3f5a48},{wand:0xc9d3cf,dach:0x5d4a42,tuer:0x40464c,laden:0xdedbd2},{wand:0xdfb9a0,dach:0x7d3d2e,tuer:0x4a3424,laden:0x6b4a35}];
function garage(b,w,f,df,r){b.box('putz',w,2.6,5.8,0,1.3,0,f,0,0,0,0);b.box('matt',w+.35,.2,6.15,0,2.68,0,0x6c6f71);b.box('matt',w-.6,2.15,.05,0,1.12,2.91,0xd8d6cf);for(let i=0;i<5;i++)b.box('matt',w-.62,.03,.03,0,.35+i*.42,2.94,0xa9a69e,0,0,0,0)}
function schuppen(b,f){b.box('holz',2.6,2.0,2.0,0,1.0,0,f,0,0,0,0);b.box('schindel',3.0,.08,2.6,0,2.18,0,0x5b5148,0,.16);b.box('matt',.85,1.75,.05,-.4,.9,1.02,0x4d3a28)}
// ---------- Autos ohne Marke: Karosserie aus Querschnitten ----------
function schale(rings,zu){const n=rings[0].length,p=[],ix=[];for(const r of rings)for(const q of r)p.push(...q);for(let i=0;i+1<rings.length;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
  if(zu)for(const e of [0,rings.length-1]){const c=[0,0,0];for(const q of rings[e])for(let k=0;k<3;k++)c[k]+=q[k]/n;const o=p.length/3;p.push(...c);for(const q of rings[e])p.push(...q);for(let j=0;j<n;j++)e?ix.push(o,o+1+j,o+1+(j+1)%n):ix.push(o,o+1+(j+1)%n,o+1+j)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function auto(typ){const b=kasten(),komb=typ===1,L=komb?4.55:3.9,w=.88,ring=(z,hw,yb,yt)=>{const m=(yb+yt)/2;return [[-hw*.86,yb,z],[hw*.86,yb,z],[hw*.98,yb+.1,z],[hw,m,z],[hw*.965,yt-.07,z],[hw*.86,yt,z],[0,yt+.025,z],[-hw*.86,yt,z],[-hw*.965,yt-.07,z],[-hw,m,z],[-hw*.98,yb+.1,z]]};
  const f=L/2;b.add('lack',schale([ring(-f,w*.7,.38,.6),ring(-f+.09,w*.87,.27,.7),ring(-f+.35,w*.96,.21,.77),ring(-f+1.0,w,.2,.87),ring(-f+1.25,w,.2,.91),ring(f-1.0,w,.2,.95),ring(f-.3,w*.97,.21,.95),ring(f-.07,w*.9,.27,.9),ring(f,w*.78,.36,.78)],true),0xffffff);
  // Kabine: Scheiben dunkel, Dach in Wagenfarbe
  const kab=(z,wu,wo,yu,yo)=>[[-wu,yu,z],[wu,yu,z],[(wu+wo)/2+.025,(yu+yo)/2,z],[wo,yo,z],[-wo,yo,z],[-(wu+wo)/2-.025,(yu+yo)/2,z]],zv=-f+1.12,zh=komb?f-.12:f-.28;
  b.add('glas',schale([kab(zv,.76,.74,.88,.9),kab(zv+.62,.8,.64,.88,1.38),kab(zv+1.0,.81,.65,.9,1.44),kab(zh-.65,.8,.645,.92,1.43),kab(zh-.28,.79,.63,.92,1.36),kab(zh,.76,.7,.92,.98)],true),0x1b2126);
  const dz=zh-.42-(zv+.66);b.add('lack',fbox(1.29,.055,dz,.025),0xffffff,lage(0,1.445,zv+.66+dz/2));
  for(const s of [-1,1]){for(const [z,ne] of [[zv+1.42,.0],[zh-.62,.0]])b.box('lack',.03,.56,.09,s*.735,1.16,z,0xffffff,0,0,s*.3);b.box('lack',.07,.07,.76,s*.715,1.16,zv+.32,0xffffff,-s*.16,-.69,0,.02);b.box('lack',.07,.07,.56,s*.71,1.18,zh-.18,0xffffff,s*.1,komb?1.0:.95,0,.02);
    b.box('lack',.13,.11,.09,s*.93,.98,zv+.52,0xffffff);b.box('glas',.27,.12,.08,s*.6,.63,-f+.1,0xdfe6ea);b.box('glas',.17,.24,.07,s*.7,.75,f-.06,0x8c1c18);b.box('matt',.012,.62,.012,s*.882,.62,zv+1.42,0x20242a,0,0,0,0);b.box('blech',.02,.025,.14,s*.895,.78,zv+1.2,0xb9bdc0)}
  b.box('matt',1.25,.16,.06,0,.42,-f+.03,0x202326);b.box('matt',.5,.11,.03,0,.42,-f-.012,0xf1f1ec);b.box('matt',.5,.11,.03,0,.6,f+.012,0xf1f1ec);
  for(const s of [-1,1])for(const z of [-f+.78,f-.8]){b.roll('matt',.36,.36,.06,s*(w-.02),.36,z,0x17191b,18,0,Math.PI/2);b.roll('matt',.31,.31,.2,s*(w-.075),.31,z,0x1b1c1e,18,0,Math.PI/2);b.roll('blech',.2,.2,.215,s*(w-.07),.31,z,0xaeb2b5,12,0,Math.PI/2);b.roll('matt',.05,.05,.225,s*(w-.07),.31,z,0x54585b,8,0,Math.PI/2)}
  return b.geos()}
// ---------- Kleinteile (werden als Instanzen gesetzt) ----------
function zaunfeld(){const b=kasten();for(const y of [.32,.82])b.box('holz',2,.075,.04,0,y,-.03,0xb8926a);for(let i=0;i<11;i++){const x=-.91+i*.182;b.box('holz',.085,.95,.022,x,.55,0,0xcaa67c);b.add('holz',new THREE.ConeGeometry(.06,.07,4),0xcaa67c,lage(x,1.06,0,Math.PI/4))}b.box('holz',.1,1.15,.1,-1,.52,-.07,0xa5805a);return b.geos()}
function leitpfosten(){const b=kasten();b.add('matt',(()=>{const g=new THREE.CylinderGeometry(.058,.066,1.0,6);g.scale(1,1,.8);return g})(),0xf4f4f0,lage(0,.5,0));b.box('matt',.125,.24,.106,0,.76,0,0x17181a,0,0,.12);b.box('licht',.045,.15,.012,0,.76,.056,0xf3b04a,0,0,0,0);b.box('licht',.045,.15,.012,0,.76,-.056,0xe9e9e2,0,0,0,0);b.box('matt',.12,.03,.1,0,1.005,0,0xf4f4f0,0,0,.25);return b.geos()}
function laterne(){const b=kasten(),f=0x5a6164;b.roll('blech',.11,.13,.5,0,.25,0,f,10);b.roll('blech',.045,.075,5.0,0,2.9,0,f,10);const K=new THREE.CatmullRomCurve3([V(0,5.35,0),V(0,5.75,.12),V(0,5.95,.5),V(0,5.98,1.0)]);b.add('blech',new THREE.TubeGeometry(K,10,.036,7),f);b.box('blech',.24,.09,.62,0,5.99,1.22,0x4a5053,0,0,0,.035);b.box('licht',.17,.03,.46,0,5.935,1.24,0xfff0d0);return b.geos()}
function grenzpfahl(){const b=kasten();b.roll('holz',.065,.07,1.5,0,.75,0,0x8a6a48,9);b.add('matt',new THREE.ConeGeometry(.068,.07,9),0x2f5a34,lage(0,1.535,0));b.roll('matt',.069,.069,.2,0,1.4,0,0x2f5a34,9);b.roll('matt',.0695,.0695,.1,0,1.25,0,0xf2efe6,9);return b.geos()}
const schriftTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
function grenzschild(){const t=schriftTex(512,256,(x,w,h)=>{x.fillStyle='#2f5a34';x.fillRect(0,0,w,h);x.strokeStyle='#f2efe6';x.lineWidth=10;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#f2efe6';x.textAlign='center';x.font='700 74px "Barlow Condensed",sans-serif';x.fillText('Nachbarrevier',w/2,118);x.font='500 42px "Barlow Condensed",sans-serif';x.fillText('Jagen und Betreten nicht erlaubt',w/2,186,w-60)});
  const g=new THREE.PlaneGeometry(.62,.31);g.translate(0,1.05,.085);const g2=g.clone();g2.rotateY(Math.PI);const p=[],u=[],n=[];for(const q of [g.toNonIndexed(),g2.toNonIndexed()]){p.push(...q.attributes.position.array);u.push(...q.attributes.uv.array);n.push(...q.attributes.normal.array)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return {geo:G,mat:new THREE.MeshStandardMaterial({map:t,roughness:.8})}}
function ortsschild(name){const G=new THREE.Group(),b=kasten();for(const x of [-.46,.46])b.roll('blech',.032,.032,2.5,x,1.25,-.04,0x9aa0a3,9);b.box('matt',1.24,.86,.03,0,2.05,-.005,0x8f9396,0,0,0,.01);G.add(b.gruppe(true));
  const vor=schriftTex(768,528,(x,w,h)=>{x.fillStyle='#f4c20d';x.fillRect(0,0,w,h);x.strokeStyle='#141414';x.lineWidth=12;x.beginPath();if(x.roundRect)x.roundRect(14,14,w-28,h-28,36);else x.rect(14,14,w-28,h-28);x.stroke();x.fillStyle='#141414';x.textAlign='center';x.font='700 138px "Barlow Condensed",sans-serif';x.fillText(name,w/2,250,w-80);x.font='500 66px "Barlow Condensed",sans-serif';x.fillText('Landkreis Treeline',w/2,380)}),
    rueck=schriftTex(768,528,(x,w,h)=>{x.fillStyle='#f4c20d';x.fillRect(0,0,w,h);x.strokeStyle='#141414';x.lineWidth=12;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#141414';x.textAlign='center';x.font='700 138px "Barlow Condensed",sans-serif';x.fillText(name,w/2,300,w-80);x.strokeStyle='#c8201a';x.lineWidth=22;x.beginPath();x.moveTo(50,h-50);x.lineTo(w-50,50);x.stroke()});
  for(const [t,s] of [[vor,1],[rueck,-1]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.18,.81),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(0,2.05,s*.014-.004);if(s<0){m.rotation.y=Math.PI;m.position.z=-.024}G.add(m)}return G}
// Reviertafel: Holzgestell mit Schindeldach, Karte als Bild (wird beim Kauf neu gezeichnet)
function reviertafel(){const G=new THREE.Group(),b=kasten(),H=0x7a5636;for(const x of [-1.15,1.15]){b.roll('holz',.075,.085,2.45,x,1.2,0,H,9);b.box('holz',.08,.7,.08,x*.86,2.05,.0,H,0,0,x>0?.75:-.75)}
  b.box('holz',2.3,1.42,.05,0,1.42,0,0x8d6844);for(const y of [.7,2.14])b.box('holz',2.42,.09,.1,0,y,.02,H);for(const s of [1,-1])b.flaeche('schindel',s>0?[V(-1.55,2.28,.55),V(1.55,2.28,.55),V(1.55,2.72,0),V(-1.55,2.72,0)]:[V(1.55,2.28,-.55),V(-1.55,2.28,-.55),V(-1.55,2.72,0),V(1.55,2.72,0)],0x6f6256);
  for(const s of [1,-1])b.flaeche('matt',s<0?[V(-1.55,2.24,.55),V(-1.55,2.68,0),V(1.55,2.68,0),V(1.55,2.24,.55)]:[V(1.55,2.24,-.55),V(1.55,2.68,0),V(-1.55,2.68,0),V(-1.55,2.24,-.55)],0x5e452e);b.roll('matt',.05,.05,3.14,0,2.72,0,0x4f3d2c,7,0,Math.PI/2);G.add(b.gruppe(true));
  const c=document.createElement('canvas');c.width=1024;c.height=640;const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.14,1.3),new THREE.MeshStandardMaterial({map:t,roughness:.75}));m.position.set(0,1.42,.032);G.add(m);G.userData={c,t};return G}
// ---------- Jagdhütte: gleiche Grundfläche und Tür wie die Lodge (x −7,7…5,1 · z −4,25…4,65, Tür bei x −5,6) ----------
function jagdhuette(){const b=kasten(),F=0x9a6d44,F2=0x5b3d27,W=9.0,D=7.0,h=2.65,n=.66;
  b.in(lage(-2.75,0,-.5),()=>{b.box('putz',W+.3,.6,D+.3,0,.08,0,0x7f7a70,0,0,0,.04);
    // Blockwände: runde Stämme, an den Ecken überstehend
    const N=9,r=h/N/2+.015;for(let i=0;i<N;i++){const y=.42+(i+.5)*(h-.1)/N,c=i%2?F:0x90643d;for(const s of [1,-1]){b.roll('holz',r,r,W+.5,0,y,s*(D/2-.14),c,8,0,Math.PI/2);if(i<N-1)b.roll('holz',r,r,D+.5,s*(W/2-.14),y+r*.5,0,c,8,Math.PI/2)}}
    b.box('holz',W-.35,h+.2,D-.35,0,h/2+.4,0,0x6a482d,0,0,0,0);
    const d=dach(b,W,D,h+.35,n,{farbe:0x6d6157,mat:'schindel',ue:.85,ug:.75,unter:F2});giebel(b,W,D,h+.35,n,d,0xa67a4e,'holz');
    b.in(lage(0,0,D/2),()=>{// Tür bei x = −5,6 (Lodge-Koordinate) → −2,85 hier
      b.in(lage(-2.85,.4,.06),()=>{b.box('holz',1.05,2.05,.09,0,1.02,.03,0x6b4427);for(const y of [.4,1.62])b.box('blech',.8,.055,.025,-.08,y,.09,0x2c2c2c);b.box('matt',.14,2.25,.18,-.6,1.1,.03,F2);b.box('matt',.14,2.25,.18,.6,1.1,.03,F2);b.box('matt',1.45,.16,.2,0,2.2,.03,F2);b.roll('blech',.03,.03,.16,.36,1.05,.12,0x2c2c2c,7,Math.PI/2);b.box('licht',.3,.34,.03,0,1.55,.085,0x6a5a42,0,0,0,0);b.box('matt',.03,.34,.03,0,1.55,.1,F2);
        b.box('holz',1.9,.2,1.0,0,-.12,.6,0x7a5636);b.box('holz',1.9,.18,.4,0,-.3,1.25,0x6f4e31)});
      for(const x of [-.35,2.6])fenster(b,x,1.2,1.15,1.05,{rahmen:0xd8c7a6,sprosse:1,laden:0x3f5a3c,an:true});
      // Laterne, Bank
      b.box('blech',.14,.2,.14,-1.75,2.35,.2,0x2c2c2c);b.box('licht',.1,.14,.1,-1.75,2.34,.2,0xffe0a8,0,0,0,0);b.box('holz',1.9,.07,.4,1.15,.62,.5,0x8d6844);b.box('holz',1.9,.35,.05,1.15,.95,.28,0x8d6844,0,-.12);for(const x of [.4,1.9])b.box('holz',.09,.6,.36,x,.32,.5,0x6f4e31)});
    b.in(lage(0,0,-D/2,Math.PI),()=>{for(const x of [-2.6,.2,2.8])fenster(b,x,1.2,1.05,1.0,{rahmen:0xd8c7a6,sprosse:1,laden:0x3f5a3c,an:x>0})});b.in(lage(-W/2,0,0,-Math.PI/2),()=>{fenster(b,0,1.2,1.15,1.05,{rahmen:0xd8c7a6,sprosse:1,laden:0x3f5a3c,an:true});b.box('holz',.3,.4,.05,0,3.55,.06,0x4c3220);for(const s of [-1,1]){const K=new THREE.CatmullRomCurve3([V(0+s*.05,3.65,.1),V(0+s*.3,3.8,.26),V(0+s*.38,4.1,.28),V(0+s*.24,4.35,.22)]);b.add('matt',new THREE.TubeGeometry(K,8,.02,6),0xcdb48c);for(const [q,l] of [[.4,.16],[.72,.15]]){const p=K.getPoint(q);b.add('matt',new THREE.ConeGeometry(.014,l,5),0xd8c39c,lage(p.x+s*.03,p.y+.05,p.z+.06,0,.7))}}/*Geweih*/});
    // Kamin aus Feldsteinen
    const rr=REVIER.zufall(9);b.box('putz',1.0,6.0,.8,1.6,3.0,-D/2-.35,0x8b857a,0,0,0,.08);for(let i=0;i<70;i++){const g=new THREE.IcosahedronGeometry(.13+rr()*.09,0);g.scale(1.25,.8,.5);const s=Math.floor(rr()*3),y=.2+rr()*5.6;b.add('matt',g,[0x8f897e,0x7b766d,0x9d968a,0x6f6a62][Math.floor(rr()*4)],s===0?lage(1.15+rr()*.9,y,-D/2-.76):lage(s===1?1.09:2.11,y,-D/2-.7+rr()*.6,Math.PI/2))}b.box('matt',1.2,.12,1.0,1.6,6.05,-D/2-.35,0x6f6a62)});
  // Holzlager am Giebel: Pultdach, Brennholzstapel
  b.in(lage(3.35,0,-.7),()=>{for(const z of [-2.3,2.3]){b.box('holz',.13,2.1,.13,1.35,1.05,z,F2);b.box('holz',.1,.1,.1,0,2,z,F2)}b.flaeche('schindel',[V(-1.6,2.75,2.75),V(1.7,2.15,2.75),V(1.7,2.15,-2.75),V(-1.6,2.75,-2.75)],0x6d6157,q=>[q.z*.5,q.x*.6]);b.flaeche('matt',[V(-1.6,2.68,-2.75),V(1.7,2.08,-2.75),V(1.7,2.08,2.75),V(-1.6,2.68,2.75)],F2);
    const rr=REVIER.zufall(5);for(let z=0;z<17;z++)for(let y=0;y<8;y++){const r=.095+rr()*.035;if(y>6&&rr()<.4)continue;b.roll('matt',r,r,.85+rr()*.1,.25,.2+y*.205,-2.0+z*.245+(y%2)*.12,[0x7a5a3c,0x6b4e34,0x8a6a48][Math.floor(rr()*3)],7,0,Math.PI/2);b.roll('matt',r*.86,r*.86,.02,.72,.2+y*.205,-2.0+z*.245+(y%2)*.12,0xd9b888,7,0,Math.PI/2)}
    b.roll('matt',.3,.33,.55,1.0,.28,3.2,0x7a5a3c,10);b.roll('matt',.29,.29,.02,1.0,.56,3.2,0xcfa878,10);b.box('blech',.05,.2,.16,1.0,.62,3.2,0x565a5d,0,0,.3);b.roll('holz',.018,.02,.7,1.25,.86,3.2,0xb98f5f,6,0,-.95)});
  return b.gruppe(true)}
// ---------- Feldfrüchte: ein Reihenstück (2,4 m) je Art und Monat ----------
// Blatt: gebogener Streifen aus n Stücken
function blatt(P,C,x,z,y,an,l,w,hub,fall,col,n){const dx=Math.cos(an),dz=Math.sin(an);n=n||3;let pr=null;for(let i=0;i<=n;i++){const t=i/n,q=[x+dx*l*t,y+hub*Math.sin(Math.min(1,t*1.6)*1.57)-fall*t*t,z+dz*l*t],b=w*(1-t*t)*.5+.002,A=[q[0]-dz*b,q[1],q[2]+dx*b],B=[q[0]+dz*b,q[1],q[2]-dx*b];
  if(pr){for(const v of [pr[0],pr[1],B,pr[0],B,A]){P.push(...v);const s=.72+.4*Math.min(1,v[1]/1.8);C.push(col[0]*s,col[1]*s,col[2]*s)}}pr=[A,B]}}
const rgb=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]};
function stiel(P,C,x,z,h,r,col,lx,lz){for(let k=0;k<3;k++){const a=k*2.094,b=a+2.094,p=(q,y,s)=>[x+Math.cos(q)*r*s+(lx||0)*y/h,y,z+Math.sin(q)*r*s+(lz||0)*y/h];for(const v of [p(a,0,1),p(b,0,1),p(b,h,.5),p(a,0,1),p(b,h,.5),p(a,h,.5)]){P.push(...v);const s=.75+.3*v[1]/h;C.push(col[0]*s,col[1]*s,col[2]*s)}}}
function frucht(art,mo){const P=[],C=[],r=REVIER.zufall(art.length*31+mo),L=2.4;let h=1;const G1=rgb(0x5f8a34),G2=rgb(0x7fa046),GE=rgb(0xc9ad5e),BR=rgb(0x9c7d48);const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  if(art==='mais'){h=[0,0,0,0,0,.28,.95,2.05,2.5,2.45,.24,.24,.24][mo];if(mo>=10||mo<5){for(let i=0;i<12;i++){stiel(P,C,-L/2+i*.2+r()*.05,(r()-.5)*.07,.17+r()*.12,.016,rgb(0xcbb47c))}return {P,C,h:.3,stoppel:1}}
    const reif=mo===9?.35:0,n=mo===5?9:7;for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n+(r()-.5)*.1,z=(r()-.5)*.1,H=h*(.92+r()*.16),c=mix(r()<.55?rgb(0x4c7429):rgb(0x688b38),GE,reif*(.4+r()));stiel(P,C,x,z,H,.017,mix(c,G2,.4),(r()-.5)*.12,(r()-.5)*.12);const m=mo===5?4:9,a0=r()*3.1;
      for(let k=0;k<m;k++){const t=(k+.5)/m,y=H*(.12+.76*t);blatt(P,C,x,z,y,a0+(k%2)*Math.PI+(r()-.5)*.7,(mo===5?.2:.62+.2*Math.sin(t*3.1))*Math.min(1,H/1.2+.2)*1.12,mo===5?.075:.118,.2*Math.min(1,H),.34*Math.min(1,H),k<2&&mo>=8?mix(c,BR,.7):c,3)}
      if(mo>=7&&mo<=9){for(let k=0;k<5;k++)blatt(P,C,x,z,H-.02,k*1.26+r(),.2,.022,.18,.02,rgb(0xcfae66),1);if(mo>=8&&r()<.75){const y=H*.45,a=a0+1.2;stiel(P,C,x+Math.cos(a)*.05,z+Math.sin(a)*.05,.001+.24,.034,mix(G2,GE,.35+reif),Math.cos(a)*.08,Math.sin(a)*.08);for(let q=P.length-54;q<P.length;q+=3)P[q+1]+=y}}}}
  else if(art==='weizen'){h=[0,.09,.1,.16,.36,.72,.92,.86,.17,.17,.07,.08,.09][mo];const st=mo===8||mo===9,go=mo===7?1:mo===6?.3:0,n=st?26:mo<4||mo>9?22:44;for(let i=0;i<n;i++){const x=-L/2+r()*L,z=(r()-.5)*(st?.24:.9),H=h*(.85+r()*.3),c=st?rgb(0xd6ba74):mix(mix(G1,G2,r()),rgb(0xd2ae56),go);
      if(st)stiel(P,C,x,z,H,.007,c);else{blatt(P,C,x,z,0,r()*6.3,H*.32,.016,H*1.02,H*.04,c,2);if(H>.5){const a=r()*6.3;blatt(P,C,x,z,H*.86,a,.07,.03,.12,.05,go?rgb(0xdcbb68):mix(c,GE,.25),1)}}}if(st)return {P,C,h:.2,stoppel:1}}
  else if(art==='raps'){h=[0,.16,.17,.32,.95,1.3,1.32,1.22,.2,.13,.16,.17,.16][mo];const st=mo===8,bl=mo===5?1:mo===4?.75:0,go=mo===7?.9:0,n=st?18:mo<4||mo>8?10:20;for(let i=0;i<n;i++){const x=-L/2+r()*L,z=(r()-.5)*.8,H=h*(.85+r()*.25),c=st?BR:mix(rgb(0x5d8247),GE,go);
      if(H<.45&&!st){for(let k=0;k<5;k++)blatt(P,C,x,z,.01,k*1.26+r(),.16+H*.4,.075,H*.75,.06,mix(rgb(0x4f7a40),rgb(0x6d9448),r()),2);continue}stiel(P,C,x,z,H,.012,c,(r()-.5)*.1,(r()-.5)*.1);if(st)continue;
      for(let k=0;k<4;k++)blatt(P,C,x,z,H*(.2+k*.14),r()*6.3,.2,.08,.05,.08,c,2);for(let k=0;k<9;k++){const y=H*(.72+k*.032),B=bl&&r()<bl;blatt(P,C,x,z,y,r()*6.3,.1+r()*.07,B?.09:.02,.07,.01,B?rgb(r()<.5?0xf3d81c:0xe8c810):c,1)}}if(st)return {P,C,h:.25,stoppel:1}}
  else{// Stoppel → Pflugacker im Winter → Rüben im Sommer
    if(mo>=8&&mo<=10){for(let i=0;i<26;i++)stiel(P,C,-L/2+r()*L,(r()-.5)*.24,.13+r()*.08,.007,rgb(0xd6ba74));return {P,C,h:.2,stoppel:1}}
    if(mo>=5&&mo<=7){h=[.14,.32,.42][mo-5];for(let i=0;i<9;i++){const x=-L/2+(i+.5)*L/9,z=(r()-.5)*.08;for(let k=0;k<7;k++)blatt(P,C,x,z,.02,k*.9+r()*.5,h*.62,.1,h*.95,h*.2,mix(rgb(0x4d8a34),rgb(0x6aa040),r()),2)}return {P,C,h}}
    return null}
  return {P,C,h}}
function fruchtGeo(art,mo){const f=frucht(art,mo);if(!f||!f.P.length)return null;const g=new THREE.BufferGeometry(),n=f.P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++){N[i*3]=.0;N[i*3+1]=1;N[i*3+2]=0}
  g.setAttribute('position',new THREE.Float32BufferAttribute(f.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(f.C,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();return {geo:g,h:f.h,stoppel:!!f.stoppel}}
const FRUCHT_MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xb0b2a0});addWind(FRUCHT_MAT,.012,1.5);
// Blätter von beiden Seiten gleich hell (sonst Rückseiten fast schwarz)
{const w=FRUCHT_MAT.onBeforeCompile;FRUCHT_MAT.onBeforeCompile=sh=>{if(w)w(sh);for(const [k,a] of [['vLightBack','vLightFront'],['vIndirectBack','vIndirectFront']])sh.fragmentShader=sh.fragmentShader.split(': '+k).join(': '+a);}}
return {kasten,fbox,lage,V,T,MAT,HAUS,FARBEN,garage,schuppen,auto,zaunfeld,leitpfosten,laterne,grenzpfahl,grenzschild,ortsschild,reviertafel,jagdhuette,fruchtGeo,FRUCHT_MAT};
})();
