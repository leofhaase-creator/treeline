// Wild – glatte, durchgehende Körper (Loft-Flächen) mit Fellstruktur
const BODY={
 reh:{col:0x9a5a33,belly:0xcfae86,len:1.05,h:.5,w:.34,leg:.7,neck:.5,head:[.17,.2,.3],walk:1.1,run:11,tilt:.45,headTilt:.55,graze:2.4,grazeHead:-.7,legT:.85,neckT:1,spiegel:1,deer:1},
 rot:{col:0x6b4528,belly:0xa58360,len:1.8,h:.85,w:.6,leg:1.05,neck:.85,head:[.28,.3,.55],walk:1.3,run:13,tilt:.5,headTilt:.55,graze:2.4,grazeHead:-.7,legT:.8,neckT:1.15,spiegel:1,tail:.12,deer:1},
 sau:{col:0x2e2723,belly:0x221d1a,len:1.3,h:.78,w:.56,leg:.38,neck:.16,head:[.34,.38,.55],walk:1,run:9,tilt:1.25,headTilt:-.85,graze:1.75,grazeHead:-.25,legT:1.35,neckT:1.4,sau:1},
 fuchs:{col:0xc8621e,belly:0xf2e6d4,len:.65,h:.3,w:.24,leg:.32,neck:.2,head:[.16,.15,.24],walk:1.2,run:10,tilt:.9,headTilt:-.55,graze:2.2,grazeHead:-.6,legT:1,neckT:1,fox:1,sock:1}
};
const yes=()=>true;
const KINDS={
 rehbock:{need:2,body:'reh',name:'Rehbock',s:1,antler:'reh',pts:12,kg:[15,22],free:yes,lure:1},
 ricke:{need:2,body:'reh',name:'Ricke',s:.95,pts:10,kg:[13,18],free:()=>false,why:'Ricke führt Kitze – Kitz vor Ricke!'},
 kitz:{need:1,body:'reh',name:'Rehkitz',s:.64,pts:6,kg:[7,11],young:1,spots:1,free:yes},
 hirsch:{need:6,body:'rot',name:'Rothirsch',s:1,antler:'rot',pts:25,kg:[110,180],free:a=>a.age!=='mittel',why:'Hirsch der Klasse II – geschont',mane:1},
 alttier:{need:5,body:'rot',name:'Alttier',s:.88,pts:18,kg:[70,95],free:()=>false,why:'führendes Alttier – Kalb vor Alttier!'},
 kalb:{need:3,body:'rot',name:'Rotwildkalb',s:.62,pts:10,kg:[35,50],young:1,free:yes},
 keiler:{need:6,body:'sau',name:'Keiler',s:1.12,tusk:1,pts:22,kg:[80,130],free:yes},
 bache:{need:5,body:'sau',name:'Bache',s:.95,pts:15,kg:[55,80],free:()=>false,why:'führende Bache – streng geschützt!'},
 ueberl:{need:3,body:'sau',name:'Überläufer',s:.74,pts:12,kg:[30,50],free:yes,yearling:1},
 frischling:{need:2,body:'sau',name:'Frischling',s:.46,pts:6,kg:[12,22],young:1,stripes:1,free:yes},
 fuchs:{need:1,body:'fuchs',name:'Fuchs',s:1,pts:8,kg:[5,8],free:yes,lure:1}
};
const rep=(k,n)=>Array(n).fill(k);
const GROUPS=[
 {k:'rehbock',w:3,m:()=>['rehbock']},{k:'ricke',w:3,m:()=>['ricke',...rep('kitz',RI(1,2))]},{k:'hirsch',w:1.4,m:()=>['hirsch']},{k:'alttier',w:1.2,m:()=>['alttier','kalb']},
 {k:'bache',w:2.2,m:()=>['bache',...rep('frischling',RI(2,4))]},{k:'ueberl',w:1.6,m:()=>rep('ueberl',RI(2,3))},{k:'keiler',w:1,m:()=>['keiler']},{k:'fuchs',w:1.6,m:()=>['fuchs']}];
function pickGroup(){const ws=GROUPS.map(g=>MP.weights[g.k]!==undefined?MP.weights[g.k]:g.w);let s=ws.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<GROUPS.length;i++){if((s-=ws[i])<=0)return GROUPS[i].m()}return ['rehbock']}

const SPH=new THREE.SphereGeometry(1,20,14);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.92,metalness:0});
const darkM=mat(0x17110d),whiteM=mat(0xf1e8da),hornM=mat(0xcdb68a),eyeM=new THREE.MeshStandardMaterial({color:0x0b0806,roughness:.08,metalness:0});
function ell(m,p,rx,ry,rz,x,y,z,zone){const e=new THREE.Mesh(SPH,m);e.scale.set(rx,ry,rz);e.position.set(x,y,z);e.castShadow=true;if(zone)e.userData.zone=zone;p.add(e);return e}
function cyl(m,p,rt,rb,h,x,y,z,zone){const c=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),m);c.position.set(x,y,z);c.castShadow=true;if(zone)c.userData.zone=zone;p.add(c);return c}
function cone(m,p,r,h,x,y,z){const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,14),m);c.position.set(x,y,z);c.castShadow=true;p.add(c);return c}

// Fell-Textur: feine Haarstriche als Relief
const furTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);
  for(let i=0;i<6000;i++){const px=Math.random()*256,py=Math.random()*256,l=3+Math.random()*9,v=(60+Math.random()*140)|0;
    x.strokeStyle='rgb('+v+','+v+','+v+')';x.lineWidth=Math.random()<.3?1.5:1;x.beginPath();x.moveTo(px,py);x.lineTo(px+R(-1.2,1.2),py+l);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,8);return t})();
const cr=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)};
// secs: [z, Mitte y, Halbbreite, Höhe oben, Höhe unten] – weich interpoliert zu einer geschlossenen Fläche
function loft(secs,o){
  const S=o.rings||44,N=o.seg||26,pos=[],uv=[],col=[],idx=[],c=new THREE.Color(),n=secs.length;
  for(let i=0;i<S;i++){
    const uu=i/(S-1),q=uu*(n-1),k=Math.min(n-2,Math.floor(q)),f=q-k;
    const P=j=>cr(secs[Math.max(0,k-1)][j],secs[k][j],secs[k+1][j],secs[Math.min(n-1,k+2)][j],f);
    const z=P(0),cy=P(1),rx=Math.max(.002,P(2)),rt=Math.max(.002,P(3)),rb=Math.max(.002,P(4));
    for(let j=0;j<=N;j++){const th=j/N*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th);
      const x=rx*cs,y=cy+(sn>0?rt:rb)*sn;pos.push(x,y,z);uv.push(j/N,uu);
      o.color(c,uu,sn,cs,i,j);col.push(c.r,c.g,c.b)}
  }
  for(let i=0;i<S-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,a+1,b,b,a+1,b+1)}
  for(const [ri,first] of [[0,1],[S-1,0]]){
    const base=ri*(N+1),ci=pos.length/3;let sx=0,sy=0,sz=0;
    for(let j=0;j<N;j++){sx+=pos[(base+j)*3];sy+=pos[(base+j)*3+1];sz+=pos[(base+j)*3+2]}
    pos.push(sx/N,sy/N,sz/N);uv.push(.5,first?0:1);col.push(col[base*3],col[base*3+1],col[base*3+2]);
    for(let j=0;j<N;j++)first?idx.push(ci,base+j+1,base+j):idx.push(ci,base+j,base+j+1)}
  const g=new THREE.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.computeVertexNormals();
  const nm=g.attributes.normal;
  for(let i=0;i<S;i++){const a=i*(N+1),b=a+N;const x=(nm.getX(a)+nm.getX(b))/2,y=(nm.getY(a)+nm.getY(b))/2,z=(nm.getZ(a)+nm.getZ(b))/2,l=Math.hypot(x,y,z)||1;nm.setXYZ(a,x/l,y/l,z/l);nm.setXYZ(b,x/l,y/l,z/l)}
  if(o.down)g.rotateX(Math.PI/2);if(o.up)g.rotateX(-Math.PI/2);
  return g;
}
const scl=(P,a,b,c)=>P.map(s=>[s[0]*a,s[1]*b,s[2]*c,s[3]*b,s[4]*b]);
// Profile (normiert): Rumpf von hinten (z<0) nach vorn
const TORSO={
 deer:[[-.56,.12,.03,.03,.03],[-.53,.12,.24,.26,.28],[-.44,.1,.43,.43,.44],[-.3,.08,.48,.45,.41],[-.12,.05,.45,.43,.36],[.06,.03,.46,.44,.42],[.22,.03,.48,.48,.5],[.36,.06,.45,.52,.52],[.47,.1,.36,.44,.44],[.54,.14,.2,.26,.26],[.57,.15,.03,.03,.03]],
 sau:[[-.56,.05,.04,.05,.05],[-.51,.06,.3,.32,.32],[-.38,.04,.42,.4,.42],[-.16,.04,.46,.44,.44],[.08,.07,.5,.52,.48],[.28,.11,.52,.6,.5],[.43,.09,.47,.52,.46],[.53,.07,.32,.36,.34],[.58,.07,.06,.06,.06]],
 fox:[[-.55,.08,.04,.04,.04],[-.5,.08,.3,.32,.32],[-.36,.06,.44,.42,.4],[-.1,.04,.42,.4,.32],[.15,.04,.44,.44,.42],[.35,.06,.42,.46,.46],[.48,.1,.3,.34,.34],[.56,.12,.04,.04,.04]]
};
const HEAD={
 deer:[[-.22,.05,.22,.25,.25],[-.08,.06,.42,.46,.42],[.12,.07,.5,.5,.44],[.32,.02,.42,.42,.42],[.55,-.07,.3,.3,.32],[.78,-.12,.24,.24,.26],[.95,-.13,.22,.21,.23],[1.02,-.13,.15,.14,.15],[1.045,-.13,.03,.03,.03]],
 sau:[[-.2,.08,.3,.4,.36],[-.02,.1,.48,.52,.46],[.2,.06,.44,.44,.44],[.45,0,.32,.32,.34],[.7,-.05,.24,.22,.25],[.9,-.07,.2,.19,.2],[1,-.07,.19,.18,.19]],
 fox:[[-.2,.05,.25,.3,.3],[-.05,.05,.48,.48,.42],[.15,.04,.5,.46,.4],[.35,-.02,.36,.3,.32],[.6,-.1,.2,.17,.2],[.85,-.14,.11,.1,.11],[.98,-.15,.06,.06,.06],[1.01,-.15,.02,.02,.02]]
};
const shape=t=>t.sau?'sau':t.fox?'fox':'deer';
const C=(h)=>new THREE.Color(h);
const geoCache={};
function parts(bk,kind){
  const key=bk+'|'+(kind.spots?'p':'')+(kind.stripes?'s':'')+(kind.mane?'m':'');
  if(geoCache[key])return geoCache[key];
  const t=BODY[bk],sh=shape(t),cB=C(t.col),cBe=C(t.belly),cW=C(0xf1e8da),cD=C(0x1a1410),cG=C(0x6e665e),cSt=C(0xc4a676),cM=C(0x3a2516);
  const mottle=(c,i,j)=>c.multiplyScalar(.93+.14*hsh(i,j,7));
  const torso=loft(scl(TORSO[sh],t.len,t.h,t.w),{rings:52,seg:30,color:(c,u,s,cs,i,j)=>{
    c.copy(cB);
    if(s>.6)c.multiplyScalar(t.sau?.8:.84);
    c.lerp(cBe,Math.min(1,Math.max(0,(-s-.35)/.4))*(t.sau?.6:1));
    if(t.spiegel&&u<.13&&s>-.75)c.lerp(cW,Math.min(1,(.13-u)/.06));
    if(t.sau&&hsh(i*1.7,j*2.3,3)>.62)c.lerp(cG,.45);
    if(t.fox&&u>.6&&s<-.2)c.lerp(cBe,.9);
    if(kind.stripes&&Math.abs(cs)>.25&&s>-.5&&s<.85&&Math.sin(s*11)>.35)c.lerp(cSt,.8);
    if(kind.spots&&s>.05&&s<.85&&u>.2&&u<.85&&hsh(Math.round(u*26),Math.round(j*1.0),11)>.86)c.lerp(cW,.85);
    mottle(c,i,j)}});
  const nL=t.neck*t.neckT,nw=t.w*t.neckT;
  const neckSecs=t.sau?[[-.18,0,.36,.36,.4],[0,0,.34,.34,.38],[.5*nL/.16*.16,0,.32,.32,.34],[1,0,.3,.3,.3],[1.15,0,.06,.06,.06]].map(s=>[s[0]*Math.max(nL,.2),s[1],s[2]*nw,s[3]*nw,s[4]*nw])
    :[[-.15,0,.3,.32,.36],[0,0,.28,.3,.34],[.3,0,.2,.22,.27],[.6,0,.16,.17,.21],[.9,0,.15,.15,.17],[1.06,0,.13,.13,.14],[1.12,0,.04,.04,.04]].map(s=>[s[0]*nL,s[1],s[2]*nw,s[3]*nw,s[4]*nw]);
  const neck=loft(neckSecs,{rings:30,seg:24,up:1,color:(c,u,s,cs,i,j)=>{c.copy(cB);
    if(kind.mane)c.lerp(cM,.75);
    if(t.fox&&s<0)c.lerp(cBe,.95);
    if(t.deer&&s<-.3&&!kind.mane)c.lerp(cBe,.35);
    if(t.sau&&hsh(i,j,5)>.6)c.lerp(cG,.45);
    mottle(c,i,j)}});
  const [hw,hh,hl]=t.head;
  const head=loft(HEAD[sh].map(s=>[s[0]*hl,s[1]*hh,s[2]*hw,s[3]*hh,s[4]*hh]),{rings:40,seg:26,color:(c,u,s,cs,i,j)=>{c.copy(cB);
    if(t.deer){if(u>.9)c.copy(cD);else if(u>.62&&s<-.55)c.lerp(cW,.9);else if(u>.55)c.multiplyScalar(.8)}
    if(t.sau){c.lerp(cG,Math.min(.75,Math.max(0,(u-.35)*1.4)));if(u>.97)c.set(0x5a4440);if(hsh(i,j,9)>.65)c.lerp(cG,.3)}
    if(t.fox){if(s<-.2&&u>.15)c.lerp(cBe,.95);if(u>.94)c.copy(cD)}
    mottle(c,i,j)}});
  const L=t.leg+t.h*.3,ul=L*.48,ll=L-ul;
  const legCol=(dark)=>(c,u,s,cs,i,j)=>{c.copy(cB).multiplyScalar(.9);if(t.fox&&dark)c.copy(cD).multiplyScalar(1.4);if(dark&&u>.86)c.copy(cD);if(t.sau&&hsh(i,j,4)>.6)c.lerp(cG,.4);mottle(c,i,j)};
  const rH=t.w*.16*t.legT,rF=t.w*.14*t.legT,rL=t.w*.12*t.legT;
  const hindUp=loft([[-.25,0,.9,1,1.1],[0,0,1,1,1.25],[.3,-.05,.95,.8,1.15],[.6,-.02,.62,.55,.75],[.9,0,.42,.4,.45],[1.05,0,.38,.38,.38],[1.1,0,.1,.1,.1]].map(s=>[s[0]*ul,s[1]*ul,s[2]*rH,s[3]*rH,s[4]*rH]),{rings:24,seg:18,down:1,color:legCol(0)});
  const frontUp=loft([[-.2,0,.75,.85,.8],[0,0,.8,.9,.85],[.35,.03,.65,.7,.6],[.7,0,.45,.42,.42],[1,0,.36,.36,.36],[1.08,0,.1,.1,.1]].map(s=>[s[0]*ul,s[1]*ul,s[2]*rF,s[3]*rF,s[4]*rF]),{rings:22,seg:18,down:1,color:legCol(0)});
  const lower=loft([[-.08,0,.5,.5,.5],[0,0,.55,.55,.6],[.12,0,.42,.4,.45],[.5,0,.3,.3,.32],[.8,0,.32,.33,.33],[.88,0,.4,.42,.4],[.97,.02,.42,.5,.38],[1,.03,.38,.42,.32]].map(s=>[s[0]*ll,s[1]*ll,s[2]*rL,s[3]*rL,s[4]*rL]),{rings:26,seg:16,down:1,color:legCol(1)});
  return geoCache[key]={torso,neck,head,hindUp,frontUp,lower,L,ul,ll};
}
function antler(p,sx,hw,hh,hl,type,lvl){
  const a=new THREE.Group();a.position.set(sx*hw*.22,hh*.42,hl*.1);p.add(a);
  if(type==='reh'){
    const L=[.16,.22,.26][lvl];a.rotation.set(-.25,0,-sx*.15);
    ell(hornM,a,.03,.022,.03,0,.01,0);cyl(hornM,a,.011,.024,L,0,L/2,0,'head');
    if(lvl>0){const t=cyl(hornM,a,.007,.014,.08,0,L*.6,.04);t.rotation.x=1}
    if(lvl>1){const t=cyl(hornM,a,.007,.014,.07,0,L*.85,-.03);t.rotation.x=-1}
    return}
  a.rotation.set(-.55,0,-sx*.55);
  const L1=[.45,.5,.55][lvl];ell(hornM,a,.055,.035,.055,0,.01,0);cyl(hornM,a,.024,.045,L1,0,L1/2,0,'head');
  if(lvl===0)return;
  const a2=new THREE.Group();a2.position.y=L1-.02;a2.rotation.x=.45;a.add(a2);
  const L2=lvl>1?.5:.35;cyl(hornM,a2,.016,.028,L2,0,L2/2,0,'head');
  const tines=lvl>1?[[.1,.32,a],[.36,.26,a],[.42,.2,a2]]:[[.12,.26,a],[.25,.18,a2]];
  for(const [y,len,par] of tines){const t=cyl(hornM,par,.007,.022,len,0,y+len*.35,len*.4);t.rotation.x=1.05}
  if(lvl>1){const k1=cyl(hornM,a2,.007,.016,.18,0,.55,.04);k1.rotation.x=.5;const k2=cyl(hornM,a2,.007,.016,.18,0,.55,-.04);k2.rotation.x=-.5}
}
function mesh(geo,m,parent,zone){const x=new THREE.Mesh(geo,m);x.castShadow=true;x.userData.zone=zone;parent.add(x);return x}

// ===================== Wild bauen =====================
function makeAnimal(kk){
  if(typeof glbKindOK!=='undefined'&&glbKindOK(kk))return makeGLBAnimal(kk);
  if(typeof BOARM!=='undefined'&&BOARM.ready&&KINDS[kk].body==='sau'&&BOARM.meta[kk])return makeBoarAnimal(kk);
  const k=KINDS[kk],t=BODY[k.body],g=new THREE.Group();g.rotation.order='YXZ';const s=k.s*R(.95,1.05);g.scale.setScalar(s);
  const age=k.young||k.yearling?'jung':['jung','mittel','alt'][RI(0,2)];
  const lvl={jung:0,mittel:1,alt:2}[age];
  const kg=Math.round(k.kg[0]+(k.kg[1]-k.kg[0])*(k.young||k.yearling?R(0,1):Math.min(1,lvl*.35+R(0,.3))));
  const tint=R(.9,1.07),P=parts(k.body,k);
  const M=new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(tint,tint*R(.97,1.02),tint),roughness:.95,metalness:0,bumpMap:furTex,bumpScale:t.sau?.03:.015});
  const by=t.leg+t.h/2;
  const torso=mesh(P.torso,M,g,'body');torso.position.y=by;
  const legs=[];
  for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    const front=sz>0,hip=new THREE.Group();hip.position.set(sx*t.w*.25,P.L,sz*t.len*.3);g.add(hip);
    mesh(front?P.frontUp:P.hindUp,M,hip,'leg');
    const knee=new THREE.Group();knee.position.y=-P.ul;hip.add(knee);
    mesh(P.lower,M,knee,'leg');
    const hb=front?0:-.14,kb=front?0:.26;hip.rotation.x=hb;knee.rotation.x=kb;
    legs.push({hip,knee,hb,kb,front});
  }
  const hp=new THREE.Group();hp.rotation.order='YXZ';hp.position.set(0,by+t.h*.16,t.len*.38);hp.rotation.x=t.tilt;g.add(hp);
  mesh(P.neck,M,hp,'neck');
  const hd=new THREE.Group();hd.position.y=t.neck*(t.sau?.9:1);hd.rotation.x=t.headTilt;hp.add(hd);
  mesh(P.head,M,hd,'head');
  const [hw,hh,hl]=t.head,earM=mat(tmpC.set(t.col).multiplyScalar(tint*.9).getHex()),earIn=mat(t.sau?0x3a312c:0xd9c2a4);
  const ears=[];
  for(const sx of [-1,1]){
    if(t.sau){
      const eg=new THREE.Group();eg.position.set(sx*hw*.32,hh*.5,-hl*.05);eg.rotation.set(-.35,0,-sx*.55);hd.add(eg);
      const e=cone(earM,eg,hw*.16,hh*.42,0,hh*.2,0);e.scale.z=.45;ears.push({g:eg,bx:-.35,sx});
      ell(eyeM,hd,.018,.018,.018,sx*hw*.36,hh*.22,hl*.25);
      if(k.tusk){const tk=cone(whiteM,hd,.018,.15,sx*hh*.22,-hh*.02,hl*.74);tk.rotation.set(-.3,0,-sx*.6)}
    }else if(t.fox){
      const eg=new THREE.Group();eg.position.set(sx*hw*.28,hh*.3,-hl*.02);eg.rotation.z=-sx*.25;hd.add(eg);
      const e=cone(earM,eg,hw*.18,hh*.75,0,hh*.32,0);e.scale.z=.45;
      const tip=cone(darkM,eg,hw*.08,hh*.22,sx*hw*.02,hh*.63,0);tip.scale.z=.45;ears.push({g:eg,bx:0,sx});
      ell(eyeM,hd,.015,.013,.015,sx*hw*.32,hh*.12,hl*.33);
    }else{
      const eg=new THREE.Group();eg.position.set(sx*hw*.45,hh*.5,-hl*.02);eg.rotation.set(-.3,0,-sx*.6);hd.add(eg);
      ell(earM,eg,hw*.17,hh*.58,.028,0,hh*.45,0);ell(earIn,eg,hw*.11,hh*.42,.012,0,hh*.45,.018);ears.push({g:eg,bx:-.3,sx});
      ell(eyeM,hd,.022,.02,.022,sx*hw*.43,hh*.16,hl*.36);
      if(k.antler)antler(hd,sx,hw,hh,hl,k.antler,lvl);
    }
  }
  let tail=null;
  if(t.tail){tail=new THREE.Group();tail.position.set(0,by+t.h*.12,-t.len*.52);tail.rotation.x=-.5;g.add(tail);cyl(M,tail,.02,.045,t.tail,0,-t.tail/2,0)}
  if(t.sau){tail=new THREE.Group();tail.position.set(0,by+t.h*.1,-t.len*.55);tail.rotation.x=-.25;g.add(tail);cyl(M,tail,.01,.022,.3,0,-.15,0);ell(darkM,tail,.025,.05,.025,0,-.31,0)}
  if(t.fox){tail=new THREE.Group();tail.position.set(0,by+t.h*.15,-t.len*.47);tail.rotation.x=-.55;g.add(tail);
    const foxM=mat(tmpC.set(t.col).multiplyScalar(tint).getHex());
    ell(foxM,tail,t.w*.3,t.w*.3,t.len*.42,0,0,-t.len*.4);ell(whiteM,tail,t.w*.19,t.w*.19,t.len*.12,0,0,-t.len*.8)}
  const ageLabel=k.young?'Jungtier':k.yearling?'einjährig':{jung:'jung',mittel:'mittelalt',alt:'alt'}[age];
  return {g,t,k,kk,s,age,lvl,ageLabel,kg,legs,hp,hd,ears,tail,torso,phase:R(0,1),state:'walk',v:0,fall:0,side:1,wait:0,wpLeft:0,target:null,after:'walk',
    wounded:false,limp:-1,leader:null,off:null,known:false,sT:R(2,6),sich:0,scented:false,blood:0,startleIn:0,removed:false,hitWhat:'',
    pauseT:R(4,9),fleeDist:0,verhoffAt:R(25,60),verhofft:false,aware:0,react:null,yawRate:0,earT:R(1,4),earK:0,breath:R(0,6),home:null,dropType:'run',harvested:false,lookY:0};
}

// ===================== Gangarten =====================
// Beinreihenfolge: [rechts vorn, links vorn, rechts hinten, links hinten]
// Schritt = Lateralfolge (LH, LF, RH, RF), Trab = diagonale Paare, Galopp = Sprunggalopp mit Schwebephase
const GAITS={
 walk:{off:[.75,.25,.5,0],duty:.66,A:.3,K:.75,stride:1.7,bob:.018,pitch:.015,kind:0},
 trot:{off:[0,.5,.5,0],duty:.46,A:.42,K:1,stride:2.8,bob:.04,pitch:.025,kind:1},
 gallop:{off:[.52,.6,.08,0],duty:.3,A:.8,K:1.35,stride:5.2,bob:.26,pitch:.14,kind:2},
 sgallop:{off:[.55,.45,.1,0],duty:.36,A:.62,K:1.1,stride:3.6,bob:.11,pitch:.08,kind:2},
 // Fuchs: Schritt im Kreuzgang – rechts vorn mit links hinten, links vorn mit rechts hinten
 dwalk:{off:[0,.5,.5,0],duty:.62,A:.3,K:.75,stride:1.7,bob:.015,pitch:.012,kind:0}
};
function legPose(p,gp,front){
  p-=Math.floor(p);
  if(p<gp.duty){const s=p/gp.duty;return [-gp.A*(1-2*s),.06*Math.sin(Math.PI*s)]}
  const s=(p-gp.duty)/(1-gp.duty);return [gp.A*Math.cos(Math.PI*s),gp.K*Math.sin(Math.PI*Math.min(1,s*1.15))*(front?1:.85)];
}
function gaitMix(a){
  const v=a.v,t=a.t,fast=t.sau||t.fox?GAITS.sgallop:GAITS.gallop,WK=t.fox?GAITS.dwalk:GAITS.walk;
  if(a.forceGait)return a.forceGait==='walk'?[WK,WK,0]:a.forceGait==='trot'?[GAITS.trot,GAITS.trot,0]:[fast,fast,0];
  const W=t.walk,T=t.trot||Math.max(t.walk*2.2,t.run*.35),Rn=t.run;
  if(v<=W*1.15)return [WK,WK,0];
  if(v<=T)return [WK,GAITS.trot,(v-W*1.15)/Math.max(.01,T-W*1.15)];
  if(v<=T*1.25)return [GAITS.trot,GAITS.trot,0];
  if(v<=Rn*.8)return [GAITS.trot,fast,(v-T*1.25)/Math.max(.01,Rn*.8-T*1.25)];
  return [fast,fast,0];
}
// Schrittlänge je Gangart (Faktor aus dem Gangart-Labor)
function gaitStride(t,gp){const m=t.sm||{};return gp.stride*(gp.kind===0?m.walk||1:gp.kind===1?m.trot||1:m.run||1)}
function bobShape(gp,p){const x=p*Math.PI*2;return gp.kind===2?Math.max(0,Math.sin(x+.4)):gp.kind===1?.5+.5*Math.cos(2*x):.5+.5*Math.cos(2*x+.5)}
function animateGait(a,dt){
  // Wild mit echtem Modell: Takt, Beine und Körperhöhe rechnet gangarten.js (gangKoerper/gangBeine in glbPose); hier nur das Kopfnicken
  if(a.glb&&a.gang&&typeof GANG!=='undefined'){const N=a.gang,p=N.phase,fl=gangTempo(a).A.gaits,fw=(N.gA===fl[2]?1-N.mixW:0)+(N.gB===fl[2]?N.mixW:0),mv=clamp(N.vr/.6,0,1);
    return {bob:0,pitch:0,nod:((1-fw)*.05*Math.sin(p*Math.PI*4+.6)+fw*.09*Math.sin(p*Math.PI*2+2.5))*mv}}
  const t=a.t,s=a.s,[gA,gB,w]=gaitMix(a);
  const stride=(gaitStride(t,gA)+(gaitStride(t,gB)-gaitStride(t,gA))*w)*t.leg*s;
  a.phase+=a.v/Math.max(.2,stride)*dt;a.phase-=Math.floor(a.phase);
  const p=a.phase,moving=a.v>.08,mv=clamp(a.v/.6,0,1);
  a.legs.forEach((L,j)=>{
    const pa=legPose(p+gA.off[j],gA,L.front),pb=legPose(p+gB.off[j],gB,L.front);
    let hip=pa[0]+(pb[0]-pa[0])*w,knee=pa[1]+(pb[1]-pa[1])*w;
    if(j===a.limp){hip*=.3;knee=knee*.4+.5}
    L.hip.rotation.x=L.hb+hip*mv;L.knee.rotation.x=L.kb+knee*mv;
  });
  const bob=(gA.bob*bobShape(gA,p)*(1-w)+gB.bob*bobShape(gB,p)*w)*t.leg*s*mv*(t.sau&&gB.kind===2?.6:1);
  const fastW=gB.kind===2?w+(gA.kind===2?1-w:0):0;
  const pitch=(fastW*gB.pitch*Math.sin(p*Math.PI*2+1.2)+(1-fastW)*.012*Math.sin(p*Math.PI*4))*mv;
  const nod=(1-fastW)*.05*Math.sin(p*Math.PI*4+.6)*mv+fastW*.09*Math.sin(p*Math.PI*2+2.5);
  return {bob,pitch,nod};
}
function idleLegs(a,f){for(const L of a.legs){L.hip.rotation.x+=(L.hb-L.hip.rotation.x)*f;L.knee.rotation.x+=(L.kb-L.knee.rotation.x)*f}}
function animateDetails(a,dt,moving){
  // Ohrenspiel, Wedel, Atmung
  if((a.earT-=dt)<=0){a.earT=R(.8,4.5)*(a.state==='stand'||a.state==='alert'?.5:1);a.earK=1;a.earSide=Math.random()<.5?0:1}
  a.earK=Math.max(0,a.earK-dt*5);
  a.ears.forEach((e,i)=>{e.g.rotation.x=e.bx+(i===a.earSide?Math.sin(a.earK*Math.PI)*.5:0)+(a.state==='alert'||a.state==='stand'?-.25:0)});
  a.breath+=dt*(a.v>4||a.state==='deathrun'?9:2.2);
  a.torso.scale.set(1,1+.014*Math.sin(a.breath),1+.006*Math.sin(a.breath));
  if(a.tail){
    if(a.t.fox)a.tail.rotation.y=Math.sin(a.phase*Math.PI*2)*.25*clamp(a.v/2,0,1)+Math.sin(a.breath*.3)*.08;
    else if(a.t.sau)a.tail.rotation.z=Math.sin(a.breath*1.7)*.4;
    else a.tail.rotation.x=-.5+(a.state==='flee'?-.7:0)+(a.earK>0?Math.sin(a.earK*9)*.3:0);
  }
}

// ===================== Revierlogik (Ansitz / Pirsch) =====================
const animals=[];
function wpAnsitz(isSau){
  if(MP.kirr&&isSau&&Math.random()<.6)return new THREE.Vector3(MP.kirr[0]+R(-3,3),0,MP.kirr[1]+R(-3,3));
  for(let n=0;n<30;n++){const v=new THREE.Vector3(R(-MP.wpX,MP.wpX),0,R(MP.wpZ[0],MP.wpZ[1]));if(inEll(v.x,v.z,.85))return v}
  return new THREE.Vector3(0,0,(MP.wpZ[0]+MP.wpZ[1])/2);
}
function landOK(x,z){const h=heightAt(x,z);return h>1.8&&h<60&&Math.abs(heightAt(x+2,z)-h)+Math.abs(heightAt(x,z+2)-h)<2.4}
function wpFor(a){
  if(MP.mode!=='pirsch')return wpAnsitz(a.t.sau);
  {const z=typeof isleSeatZone==='function'?isleSeatZone():null;if(z&&Math.random()<.85)for(let n=0;n<20;n++){const an=R(0,6.28),r=Math.sqrt(Math.random())*.82,x=z.x+Math.cos(an)*z.rx*r,y=z.z+Math.sin(an)*z.rz*r;if(landOK(x,y)&&Math.hypot(x-z.kx,y-z.kz)>z.min&&(!z.cl||isleClEll(z.cl,x,y)<.9))return new THREE.Vector3(x,0,y)}}
  const hm=a.home||a.g.position;
  for(let n=0;n<30;n++){const x=hm.x+R(-75,75),z=hm.z+R(-75,75);if(landOK(x,z))return new THREE.Vector3(x,0,z)}
  return hm.clone();
}
function exitFor(a,flee){
  const p=a.g.position;
  if(MP.mode==='pirsch'){
    let ang=Math.atan2(p.x-PL.x,p.z-PL.z)+R(-.6,.6);
    for(let n=0;n<12;n++){const d=R(170,230),x=p.x+Math.sin(ang)*d,z=p.z+Math.cos(ang)*d;if(landOK(x,z))return new THREE.Vector3(x,0,z);ang+=(n%2?1:-1)*.35*(n+1)}
    return new THREE.Vector3(p.x*.7,0,p.z*.7);
  }
  let ang=Math.atan2(p.x,p.z-MP.cz);
  if(flee){ang+=R(-.5,.5);if(Math.cos(ang)>.4)ang+=Math.sign(Math.sin(ang)||1)*1.2}
  return new THREE.Vector3(Math.sin(ang)*MP.rx*1.18,0,MP.cz+Math.cos(ang)*MP.rz*1.18);
}
// Zu Fuß (nach dem Abbaumen): kein Wild im Umkreis von 50 m auftauchen lassen
function spawnPoint(isSau){
  if(PL.onFoot&&MP.mode!=='pirsch'){for(let n=0;n<40;n++){const p=spawnPoint0(isSau);if(p&&Math.hypot(p.x-PL.x,p.z-PL.z)>=50)return p}return null}
  return spawnPoint0(isSau);
}
function spawnPoint0(isSau){
  if(MP.mode==='pirsch'){
    {const z=typeof isleSeatZone==='function'?isleSeatZone():null;if(z)for(let n=0;n<40;n++){const an=R(0,6.28),k=R(1.12,1.5),x=z.x+Math.cos(an)*z.rx*k,y=z.z+Math.sin(an)*z.rz*k;if(landOK(x,y)&&Math.hypot(x-z.kx,y-z.kz)>Math.max(35,z.min))return new THREE.Vector3(x,0,y)}}
    for(let n=0;n<60;n++){const a=R(0,6.28),d=R(90,230),x=PL.x+Math.sin(a)*d,z=PL.z+Math.cos(a)*d;if(Math.hypot(x,z)<ISL*.95&&landOK(x,z))return new THREE.Vector3(x,0,z)}
    return null;
  }
  if(MP.corn&&isSau&&Math.random()<.75)return new THREE.Vector3(R(MP.corn[0]+5,MP.corn[1]-5),0,MP.corn[2]-R(2,6));
  if(MP.groves&&Math.random()<.75){const gv=MP.groves[RI(0,MP.groves.length-1)],a=R(0,6.28);return new THREE.Vector3(gv[0]+Math.sin(a)*gv[2]*.8,0,gv[1]+Math.cos(a)*gv[2]*.8)}
  const a=R(.8,Math.PI*2-.8);return new THREE.Vector3(Math.sin(a)*MP.rx*1.05,0,MP.cz+Math.cos(a)*MP.rz*1.05);
}
function spawnGroup(list){
  const isSau=KINDS[list[0]].body==='sau',p=spawnPoint(isSau);if(!p)return null;
  let leader=null;
  list.forEach((kk,i)=>{
    const a=makeAnimal(kk);a.home=p.clone();a.g.position.set(p.x+R(-2,2),0,p.z+R(-2,2));a.g.position.y=heightAt(a.g.position.x,a.g.position.z);
    if(i===0){leader=a;a.wpLeft=RI(2,5)}else{a.leader=leader;a.off=new THREE.Vector3(R(-1.8,1.8),0,-1.5*i-R(0,1))}
    a.g.userData.animal=a;scene.add(a.g);animals.push(a)});
  const target=wpFor(leader);
  for(const a of animals)if(a===leader||a.leader===leader){a.target=target.clone();a.g.rotation.y=Math.atan2(target.x-p.x,target.z-p.z)}
  return leader;
}
function nextWaypoint(a){if(--a.wpLeft<=0&&MP.mode!=='pirsch'){a.state='leave';a.target=exitFor(a,false)}else{if(MP.mode==='pirsch'&&a.wpLeft<=0)a.wpLeft=RI(2,5);a.state='walk';a.target=wpFor(a)}}
function startle(a,delay){if(a.state==='down'||a.state==='deathrun')return;if(!a.startleIn||delay<a.startleIn)a.startleIn=Math.max(.01,delay)}
let schreckT=0;
function doStartle(a){
  if(a.state==='down'||a.state==='deathrun')return;
  if(a.state==='flee'||(a.state==='stand'&&a.after==='flee')){a.state='flee';a.target=exitFor(a,true);return}
  a.state='alert';a.wait=R(.2,.6);a.leader=null;
  if(a.k.body==='reh'&&schreckT<=0&&Math.random()<.7){schreckT=3;schreck(a.g.position)}
}
function knockDown(a,type){a.state='down';a.fall=0;a.side=Math.random()<.5?-1:1;a.dropType=type||'run';a.react=null}
const lerp=(o,key,v,f)=>{o[key]+=(v-o[key])*f};
// Jedes Stück hat sein eigenes Tempo und eigene Gewohnheiten – so bewegt sich ein Rudel nicht im Gleichtakt
function pers(a){
  if(!a.pz)a.pz={sp:R(.88,1.12),head:R(.55,1.35),hf1:R(.13,.32),hf2:R(.41,.77),ph:R(0,6.3),amp:R(.4,.75),
    lag:R(.25,2.4),lagT:0,lookD:R(.2,2.2),lookT:0,lookOff:R(-.22,.22),glanceT:R(2,7),glance:0,glanceY:0};
  return a.pz;
}
function lookAtPlayer(a,f){
  const P=pers(a);
  const dx=cam.position.x-a.g.position.x,dz=cam.position.z-a.g.position.z;
  let rel=Math.atan2(dx,dz)-a.g.rotation.y+P.lookOff;rel=Math.atan2(Math.sin(rel),Math.cos(rel));
  // ab und zu kurz wegschauen (in eigenem Rhythmus)
  if(P.glance>0)rel=P.glanceY;
  lerp(a.hp.rotation,'y',clamp(rel,-1.2,1.2),f*P.head);
}
// Kopf hin und her beim Sichern: zwei Schwingungen je Stück, mit Pausen, nie alle gleich
function scanHead(a){const P=pers(a),t=a.breath;
  const w=Math.sin(t*P.hf1+P.ph)*.7+Math.sin(t*P.hf2+P.ph*1.7)*.3;
  const hold=smooth(.15,.45,Math.abs(Math.sin(t*P.hf1*.5+P.ph*.3)));
  return w*P.amp*hold}
// Wahrnehmung beim Pirschen: Gehör, Sicht (nur bei freier Sichtlinie), Wind
let bushGrid=null;
function wildNight(){return 1-smooth(.55,1.05,dayT)*.65}       // 1 am Tag, ca. 0,35 in der Nacht
function wildEye(){if(!PL.onFoot&&MP.mode==='pirsch')return {x:cam.position.x,y:cam.position.y,z:cam.position.z,seat:true};
  return {x:PL.x,y:heightAt(PL.x,PL.z)+(PL.prone?.4:PL.crouch?1.05:1.68),z:PL.z,seat:false}}
// Sichtlinie vom Kopf des Stücks zu deinen Augen: Gelände, Stämme, Büsche und Walddichte verdecken
function wildLOS(a,e){
  const ax=a.g.position.x,az=a.g.position.z,ay=heightAt(ax,az)+1.1*(a.s||1);
  // Kanzel: nur durch das Fenster (vorne und schräg seitlich)
  if(e.seat&&typeof hsYaw==='function'){const fy=(typeof isIsle==='function'&&isIsle()&&ISLE.kanz[ISLE.cur])?ISLE.kanz[ISLE.cur].yaw:hsYaw(),dx=ax-e.x,dz=az-e.z;const rel=Math.atan2(-dx,-dz)-fy;if(Math.cos(rel)<.42)return false}
  const dx=e.x-ax,dz=e.z-az,d=Math.hypot(dx,dz),n=Math.max(2,Math.ceil(d/1.5)),st=d/n;let cover=0;
  for(let i=1;i<n;i++){const t=i/n,x=ax+dx*t,z=az+dz*t,y=ay+(e.y-ay)*t,dd=d*t;if(dd<1.5||d-dd<2)continue;
    const g=heightAt(x,z);if(g+.25>y)return false;
    const low=y-g<4?1:.35,fd=typeof forestD==='function'?forestD(x,z):0;if(fd>.5)cover+=(fd-.5)*.8*st*low;
    const key=Math.floor(x/8)+','+Math.floor(z/8);
    const tc=treeGrid&&treeGrid.get(key);if(tc)for(const q of tc){if(Math.hypot(q[0]-x,q[1]-z)<q[2]+.2){cover+=.6;break}}
    const bc=bushGrid&&bushGrid.get(key);if(bc&&y-g<2.6)for(const q of bc){if(Math.hypot(q[0]-x,q[1]-z)<q[2]){cover+=.85;break}}
    if(cover>=1)return false}
  return true}
function senseUpdate(dt){
  let warn=0;
  const wx=Math.sin(windDir),wz=Math.cos(windDir),e=wildEye(),nf=wildNight();
  for(const a of animals){
    if(['down','flee','deathrun','alert'].includes(a.state)){continue}
    const dx=e.x-a.g.position.x,dz=e.z-a.g.position.z,d=Math.hypot(dx,dz);
    if(d>260){a.aware=Math.max(0,a.aware-dt*.1);continue}
    const seat=e.seat,kl=typeof KLEIDUNG!=='undefined'?KLEIDUNG:null,hear=(kl?kl.leiseF():1)*(8+PL.noise*80)*(seat?.5:1)*(.55+.45*nf),see=(kl?kl.tarnF():1)*(PL.crouch?30:66)*(PL.moving?1.3:.5)*nf*(seat?.3:1)*(PL.prone?.6:1)*(typeof lampSee==='function'?lampSee(a):1);
    const fwd=Math.atan2(dx,dz)-a.g.rotation.y,inView=Math.cos(fwd)>-.35;
    let inc=0;
    if(d<hear)inc+=(1-d/hear)*1.3;
    if(inView&&d<see){if((a._losT=(a._losT||0)-dt)<=0){a._losT=.25;a._los=wildLOS(a,e)}if(a._los)inc+=(1-d/see)*1.6}
    if(d<MP.scent*(seat?.5:1)&&windSpd>.7&&((-dx)*wx+(-dz)*wz)/d>.86){inc+=2.2;if(!a.scented){a.scented=true}}
    a.aware=clamp(a.aware+inc*dt-dt*.07,0,1.2);
    if(a.aware>.45&&['walk','graze','leave'].includes(a.state)){a.after=a.state;a.state='stand';a.wait=R(2,4)}
    if(a.aware>=1){startle(a,.05);if(a.scented)msg('Das Wild hat Wind bekommen!')}
    if(a.aware>.3&&d<200)warn=Math.max(warn,a.aware);
  }
  return warn;
}
function updateAnimals(dt){
  for(let i=animals.length-1;i>=0;i--){
    const a=animals[i],g=a.g,t=a.t,s=a.s,f=Math.min(1,dt*4);
    const gy=heightAt(g.position.x,g.position.z);
    if(a.startleIn>0&&(a.startleIn-=dt)<=0){a.startleIn=0;doStartle(a)}
    if(MP.mode==='pirsch'&&!a.wounded&&a.state!=='down'&&Math.hypot(g.position.x-PL.x,g.position.z-PL.z)>440){a.removed=true;scene.remove(g);animals.splice(i,1);continue}
    animateDetails(a,dt);
    if(a.state==='down'){
      if(a.haltung)continue;   // natürliche Haltung (HALTUNG): Umfallen und Liegen rechnet haltung.js
      a.v*=Math.pow(.02,dt);g.position.x+=Math.sin(g.rotation.y)*a.v*dt;g.position.z+=Math.cos(g.rotation.y)*a.v*dt;
      const fy=heightAt(g.position.x,g.position.z);
      if(a.fall<1){
        a.fall=Math.min(1,a.fall+dt*(a.dropType==='fold'?1.5:1.05));
        const e1=smooth(0,.4,a.fall),e2=smooth(.35,1,a.fall);
        g.rotation.z=a.side*e2*Math.PI/2;
        g.rotation.x=.32*e1*(1-e2);
        g.position.y=fy-(t.leg*.5*s)*e1*(1-e2)+e2*t.w*.48*s;
        a.legs.forEach(L=>{
          const fold=L.front?e1:smooth(.15,.55,a.fall);
          L.hip.rotation.x=L.hb+(L.front?-.2:.35)*fold*(1-e2)+(L.front?-.35:.4)*e2;
          L.knee.rotation.x=L.kb+1.6*fold*(1-e2)+.25*e2});
        lerp(a.hp.rotation,'x',t.tilt+.7,f);lerp(a.hp.rotation,'y',0,f);lerp(a.hd.rotation,'x',t.headTilt,f);
      }else g.position.y=fy+t.w*.48*s;
      continue}
    // Folgetiere
    if(a.leader){
      const Ld=a.leader;
      if(Ld.removed||['down','flee','alert','deathrun'].includes(Ld.state)){a.leader=null;if(Ld.removed){a.state='leave';a.target=exitFor(a,false)}else startle(a,R(.2,.7))}
      else if(['walk','graze','leave','stand'].includes(a.state)){
        a.target=Ld.g.position.clone().add(tmpV.copy(a.off).applyAxisAngle(UP,Ld.g.rotation.y));
        const d=Math.hypot(a.target.x-g.position.x,a.target.z-g.position.z),still=Ld.state==='graze'||Ld.state==='stand';
        const P=pers(a);
        if(still&&d<1.3){if(a.state!=='graze'&&a.state!=='stand'){a.v*=.97;if((P.lagT+=dt)>P.lag){P.lagT=0;P.lag=R(.25,2.4);a.state=Ld.state==='stand'?'stand':'graze';a.wait=1e9}}}
        else if(d>1||!still){if(a.state==='walk'||(P.lagT+=dt)>P.lag*.6){P.lagT=0;a.state='walk'}}
        // folgt das Leittier wieder, setzt sich jedes Stück etwas später in Bewegung
        a.catchup=d>3?1.8:1;
      }
    }
    if(a.state==='graze'||a.state==='alert'||a.state==='stand'){
      const al=a.state==='alert',st=a.state==='stand';
      if(!al&&!st){if((a.sT-=dt)<0){a.sich=R(1.2,3);a.sT=R(4,10)}if(a.sich>0)a.sich-=dt}
      const up=al||st||a.sich>0,rate=Math.min(1,dt*(up?6:1.8));
      lerp(a.hp.rotation,'x',up?t.tilt-.32:t.graze+Math.sin(a.breath*.7)*.05,rate);
      lerp(a.hd.rotation,'x',up?t.headTilt:t.grazeHead,rate);
      const P=pers(a);
      if(up){P.lookT+=dt;if((P.glanceT-=dt)<=0){P.glance=R(.6,1.8);P.glanceY=R(-.9,.9);P.glanceT=R(3,9)}if(P.glance>0)P.glance-=dt}else P.lookT=0;
      if(up&&P.lookT>P.lookD&&(al||a.aware>.3||MP.mode!=='pirsch'&&st))lookAtPlayer(a,Math.min(1,dt*3));
      else lerp(a.hp.rotation,'y',(up||a.sich>0)?scanHead(a):0,Math.min(1,dt*2*P.head));
      if(!up&&P.lookT===0)P.lookD=R(.2,2.2);
      idleLegs(a,f);
      if(typeof GANG!=='undefined'&&a.glb)a.v=Math.max(0,a.v-dt*Math.min(GANG.beschl.brems,1.5+a.v*.8));else a.v*=Math.pow(.05,dt);
      if(a.v>.25){g.position.x+=Math.sin(g.rotation.y)*a.v*dt;g.position.z+=Math.cos(g.rotation.y)*a.v*dt}
      // beim Äsen ab und zu einen Schritt weiter
      if(a.state==='graze'&&!a.leader&&Math.random()<dt*.15){a.v=.5}
      if(a.v>.1)animateGait(a,dt);
      g.position.y=heightAt(g.position.x,g.position.z);
      lerp(g.rotation,'x',-slopeAt(a),f);lerp(g.rotation,'z',0,f);
      if((a.wait-=dt)<=0){if(al){a.state='flee';a.target=exitFor(a,true)}else if(st)a.state=a.after==='stand'?'walk':a.after;else nextWaypoint(a)}
      continue}
    const run=a.state==='flee'||a.state==='deathrun';
    // beunruhigt (ziehend, aber stark aufmerksam): laufend (Trab) statt gehend
    const unruhig=!run&&!a.wounded&&(a.state==='walk'||a.state==='leave')&&(a.aware||0)>=.8;
    const sp=(run?t.run*(a.wounded?.72:1):unruhig?(t.trot||Math.max(t.walk*2.2,t.run*.35)):t.walk*(a.catchup||1))*pers(a).sp;
    {const dv=(sp-a.v)*Math.min(1,dt*(run?2.4:1.4)),B=typeof GANG!=='undefined'&&a.glb?GANG.beschl:null;   // sanft anfahren und bremsen
     a.v+=B?clamp(dv,-B.brems*dt,(run?B.flucht:sp>2?3:B.geh)*dt):dv}
    lerp(a.hp.rotation,'y',0,f);
    if(a.state==='deathrun'&&(a.wait-=dt)<=0){knockDown(a,'run');if(typeof bloodPool==='function')bloodPool(a);continue}
    const dx=a.target.x-g.position.x,dz=a.target.z-g.position.z,dist=Math.hypot(dx,dz);
    if(dist<1.2){
      if(a.state==='walk'){a.state='graze';a.wait=a.leader?1e9:R(5,12)}
      else if(MP.mode==='pirsch'&&!a.wounded&&a.state==='flee'){a.state='stand';a.after='walk';a.wait=R(3,6);a.verhofft=false;a.fleeDist=0;a.aware=.2;a.home=g.position.clone()}
      // todkrankes Stück verlässt das Revier nicht: es tut sich nieder
      else if(a.wounded&&a.hpFloor!=null&&a.hpFloor<HP_DEATH){a.state='stand';a.wait=1e9;a.v=0}
      else{
        if(a.wounded){score-=15;report.push({name:a.k.name,age:a.ageLabel,kg:'–',how:'krank abgegangen ('+a.hitWhat+')',dist:a.shotDist,p:-15,bad:1});renderHud();msg('Krankes Stück abgegangen – Nachsuche nötig · −15')}
        a.removed=true;scene.remove(g);animals.splice(i,1)}
      continue}
    if(!a.leader&&(a.state==='walk'||a.state==='leave')&&(a.pauseT-=dt)<=0){a.pauseT=R(5,12);if(Math.random()<.72){a.after=a.state;a.state='stand';a.wait=R(3.5,8);continue}}
    if(a.state==='flee'&&!a.wounded&&!a.verhofft){a.fleeDist+=a.v*dt;if(a.fleeDist>a.verhoffAt){a.verhofft=true;if(Math.random()<.75){a.after='flee';a.state='stand';a.wait=R(2.5,5.5);continue}}}
    let diff=Math.atan2(dx,dz)-g.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));
    const turn=diff*Math.min(1,dt*(run?3.5:1.8));g.rotation.y+=turn;a.yawRate+=(turn/Math.max(dt,.001)-a.yawRate)*Math.min(1,dt*5);
    const step=Math.min(dist,a.v*dt);
    let nx=g.position.x+Math.sin(g.rotation.y)*step,nz=g.position.z+Math.cos(g.rotation.y)*step;
    if(MP.mode==='pirsch'&&heightAt(nx,nz)<.8){a.target=exitFor(a,run);nx=g.position.x;nz=g.position.z}
    g.position.x=nx;g.position.z=nz;
    if((a.wounded||a.state==='deathrun')&&typeof bloodTrail==='function')bloodTrail(a,step);
    const gm=animateGait(a,dt);
    let ry=0,rp=0;
    if(a.react){a.react.t+=dt;const q=a.react.t/a.react.d;
      if(q>=1)a.react=null;else{const k=Math.sin(Math.PI*q);
        if(a.react.type==='jump'){ry=k*.75*t.leg*s;rp=-.25*k;a.legs[2].hip.rotation.x+=1.1*k;a.legs[3].hip.rotation.x+=1.1*k}
        else if(a.react.type==='hunch'){rp=.12*k;a.legs[2].knee.rotation.x+=.6*k;a.legs[3].knee.rotation.x+=.6*k}}}
    const hurt=a.wounded?.35:0;
    lerp(a.hp.rotation,'x',(run?t.tilt+.22:t.tilt)+gm.nod+hurt,Math.min(1,dt*6));lerp(a.hd.rotation,'x',t.headTilt,f);
    g.position.y=heightAt(g.position.x,g.position.z)+gm.bob+ry;
    g.rotation.x=-slopeAt(a)+gm.pitch+rp;
    g.rotation.z=clamp(-a.yawRate*.05*clamp(a.v/5,0,1),-.25,.25)+(a.wounded?Math.sin(a.phase*Math.PI*2)*.06:0);
  }
}
function slopeAt(a){if(MP.mode!=='pirsch')return 0;const g=a.g,L=a.t.len*a.s*.5,sx=Math.sin(g.rotation.y)*L,sz=Math.cos(g.rotation.y)*L;
  return Math.atan2(heightAt(g.position.x+sx,g.position.z+sz)-heightAt(g.position.x-sx,g.position.z-sz),L*2)}

// Schweiß / Pirschzeichen
const bloodGeo=new THREE.CircleGeometry(.12,8),bloodMat=new THREE.MeshBasicMaterial({color:0x6a0d0d,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const decals=[];
function bloodAt(p,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(bloodGeo,bloodMat);m.rotation.x=-Math.PI/2;const x=p.x+R(-.5,.5),z=p.z+R(-.5,.5);m.position.set(x,heightAt(x,z)+.06,z);m.scale.setScalar(R(.5,1.4));scene.add(m);decals.push(m);if(decals.length>260)scene.remove(decals.shift())}}
// Trophäenwertung
function trophy(a){
  const q=(a.kg-a.k.kg[0])/(a.k.kg[1]-a.k.kg[0])*.6+(a.k.antler?a.lvl*.2:.2)+R(0,.15);
  return q>.85?{name:'Gold',col:'#e8c35a'}:q>.55?{name:'Silber',col:'#c9cfd6'}:{name:'Bronze',col:'#c98a55'};
}
