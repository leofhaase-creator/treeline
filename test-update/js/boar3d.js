'use strict';
// ===================== Schwarzwild: detaillierte Modelle mit Skelett =====================
const BOARM={ready:false,meta:null,geo:{},kind:{keiler:'keiler',bache:'bache',ueberl:'ueberl',frischling:'frischling'}};
// Gangparameter für das Skelett (Ruhelage = 0)
BODY.sauM={col:0x2e2723,belly:0x221d1a,len:1.25,h:.55,w:.5,leg:.38,neck:.16,head:[.34,.38,.55],walk:1,run:9,tilt:0,headTilt:0,graze:.55,grazeHead:.3,legT:1,neckT:1,sau:1,boarModel:1};
const headP=(p,H)=>[p[0]*H,.6+(p[1]-.6)*H,.32+(p[2]-.32)*H];
function boarBones(H){
  const L=[{n:'root',p:[0,0,0],par:-1},{n:'spine',p:[0,.62,-.1],par:0,seg:[[0,.6,-.55],[0,.62,.28]]},
    {n:'neck',p:[0,.64,.3],par:1,seg:[[0,.64,.3],headP([0,.6,.56],H)]},
    {n:'head',p:headP([0,.58,.6],H),par:2,seg:[headP([0,.56,.6],H),headP([0,.42,.92],H)]}];
  // Reihenfolge wie im Spiel: rechts vorn, links vorn, rechts hinten, links hinten
  for(const [sx,front] of [[1,1],[-1,1],[1,0],[-1,0]]){
    const hipP=front?[.13*sx,.56,.22]:[.13*sx,.58,-.38],kneeP=front?[.12*sx,.3,.24]:[.12*sx,.26,-.43],footP=front?[.115*sx,0,.29]:[.115*sx,0,-.37];
    const hi=L.length;L.push({n:'hip',p:hipP,par:1,seg:[[hipP[0],hipP[1]-.06,hipP[2]],kneeP],side:sx,front});
    L.push({n:'knee',p:kneeP,par:hi,seg:[kneeP,footP],side:sx,front,lower:1});
  }
  L.push({n:'tail',p:[0,.72,-.6],par:1,seg:[[0,.72,-.6],[0,.42,-.67]]});
  return L;
}
function segDist(px,py,pz,a,b){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],ax=px-a[0],ay=py-a[1],az=pz-a[2];const t=Math.max(0,Math.min(1,(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(ax-bx*t,ay-by*t,az-bz*t)}
// Automatische Hautbindung: jede Hautstelle folgt den nächsten erlaubten Knochen
function skinWeights(pos,H){
  const B=boarBones(H),n=pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  const sm=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
  const hz=.32+(.28-.32)*H,headZ=.32+(.5-.32)*H;
  for(let v=0;v<n;v++){
    const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],cand=[];
    B.forEach((b,i)=>{
      if(!b.seg)return;let gate=1;
      if(b.n==='neck')gate=sm(hz-.1,hz+.06,z);
      else if(b.n==='head')gate=sm(headZ-.08,headZ+.06,z);
      else if(b.n==='tail')gate=(z<-.56&&y>.36&&Math.abs(x)<.07)?1:0;
      else if(b.side!==undefined){
        gate=sm(-.04,.04,x*b.side)*sm(.6,.42,y)*(b.front?sm(-.12,.05,z):sm(.12,-.05,z));
        if(b.lower)gate*=sm(.4,.3,y);else gate*=sm(.18,.3,y);
      }
      else if(b.n==='spine')gate=sm(.26,.4,y);
      if(gate<=.001)return;const d=segDist(x,y,z,b.seg[0],b.seg[1]);cand.push([i,gate/(Math.pow(d,4)+1e-7)]);
    });
    if(!cand.length)cand.push([1,1]);
    cand.sort((a,b)=>b[1]-a[1]);const top=cand.slice(0,4),s=top.reduce((a,c)=>a+c[1],0);
    top.forEach((c,j)=>{si[v*4+j]=c[0];sw[v*4+j]=c[1]/s});
  }
  return {si,sw};
}
async function loadBoarModels(){
  try{
    const meta=await (await fetch('models/meta.json')).json();BOARM.meta=meta;
    for(const k of Object.keys(meta)){
      const txt=(await (await fetch('models/'+k+'.b64.txt')).text()).trim(),bin=atob(txt),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      const buf=u8.buffer,dv=new DataView(buf),nv=dv.getUint32(0,true),ni=dv.getUint32(4,true);
      let o=8;const P=new Int16Array(buf.slice(o,o+nv*6));o+=nv*6;const Nn=new Int8Array(buf,o,nv*3);o+=nv*3;const Cc=new Uint8Array(buf,o,nv*3);o+=nv*3;const Fl=new Uint8Array(buf,o,nv);o+=nv;o+=o%2;
      const I=new Uint16Array(buf.slice(o,o+ni*2));
      const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),fl=new Float32Array(nv),uv=new Float32Array(nv*2);
      for(let i=0;i<nv*3;i++){pos[i]=P[i]/20000;nor[i]=Nn[i]/127;col[i]=Cc[i]/255}
      for(let i=0;i<nv;i++){fl[i]=Fl[i]/255*.08;const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];uv[i*2]=Math.atan2(x,y-.6)*.3/.1;uv[i*2+1]=z/.1+(y<.34?y/.1:0)}
      const {si,sw}=skinWeights(pos,meta[k].H);
      const g=new THREE.BufferGeometry();g.setIndex(new THREE.BufferAttribute(I,1));
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
      g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('fl',new THREE.BufferAttribute(fl,1));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
      g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
      g.computeBoundingSphere();BOARM.geo[k]=g;
    }
    BOARM.ready=true;
  }catch(e){BOARM.ready=false}
}
// Fell in Schichten (mit Skelett verformt)
const boarFurTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){const v=(70+Math.random()*185)|0;x.fillStyle='rgb('+v+','+v+','+v+')';x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,1.2+Math.random()*1.3,1.8+Math.random()*2.2,0,0,6.283);x.fill()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const BOAR_SHELLS=5;
const boarShellMats=Array.from({length:BOAR_SHELLS},(_,i)=>{const k=(i+1)/BOAR_SHELLS;
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,alphaMap:boarFurTex,alphaTest:.15+.75*k});m.skinning=true;
  m.color.setScalar(.62+.55*k);
  m.onBeforeCompile=sh=>{sh.uniforms.uK={value:k};sh.vertexShader='uniform float uK;\nattribute float fl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=objectNormal*uK*fl*1.25+vec3(0.,-.35,-.6)*uK*uK*fl;')};
  m.customProgramCacheKey=()=>'boarshell'+i;return m});
const boarEyeMat=new THREE.MeshStandardMaterial({color:0x0c0907,roughness:.12,metalness:.25});
const boarTuskMat=new THREE.MeshStandardMaterial({color:0xe9dfc8,roughness:.35});
const hitProxyMat=new THREE.MeshBasicMaterial({visible:false});
const noRay=()=>{};
function horn(pts,r0,seg){
  const curve=new THREE.CatmullRomCurve3(pts),N=seg||14,RR=8,pos=[],ind=[];
  for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),tg=curve.getTangentAt(t),n=new THREE.Vector3(0,1,0).cross(tg).normalize(),b=tg.clone().cross(n).normalize(),r=r0*(1-t*.92);
    for(let j=0;j<RR;j++){const a=j/RR*Math.PI*2;pos.push(p.x+(n.x*Math.cos(a)+b.x*Math.sin(a))*r,p.y+(n.y*Math.cos(a)+b.y*Math.sin(a))*r,p.z+(n.z*Math.cos(a)+b.z*Math.sin(a))*r)}}
  for(let i=0;i<N;i++)for(let j=0;j<RR;j++){const a=i*RR+j,b=i*RR+(j+1)%RR,c=a+RR,d=b+RR;ind.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return g;
}
const tmpBoneV=new THREE.Vector3();
function makeBoarAnimal(kk){
  const k=KINDS[kk],t=BODY.sauM,m=BOARM.meta[kk],H=m.H,geo=BOARM.geo[kk];
  const g=new THREE.Group();g.rotation.order='YXZ';const s=m.s*R(.95,1.05);g.scale.setScalar(s);
  const age=k.young||k.yearling?'jung':['jung','mittel','alt'][RI(0,2)],lvl={jung:0,mittel:1,alt:2}[age];
  const kg=Math.round(k.kg[0]+(k.kg[1]-k.kg[0])*(k.young||k.yearling?R(0,1):Math.min(1,lvl*.35+R(0,.3))));
  // Skelett
  const defs=boarBones(H),bones=defs.map(d=>{const b=new THREE.Bone();b.rotation.order='YXZ';return b});
  defs.forEach((d,i)=>{const pp=d.par>=0?defs[d.par].p:[0,0,0];bones[i].position.set(d.p[0]-pp[0],d.p[1]-pp[1],d.p[2]-pp[2]);if(d.par>=0)bones[d.par].add(bones[i])});
  const skel=new THREE.Skeleton(bones);
  const tint=R(.9,1.08);
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,color:new THREE.Color(tint,tint*R(.97,1.02),tint)});mat.skinning=true;
  const body=new THREE.SkinnedMesh(geo,mat);body.castShadow=true;body.add(bones[0]);g.add(body);g.updateMatrixWorld(true);body.bind(skel);body.raycast=noRay;
  const shells=[];
  for(const sm of boarShellMats){const sh=new THREE.SkinnedMesh(geo,sm);sh.bind(skel,body.bindMatrix);sh.raycast=noRay;g.add(sh);shells.push(sh)}
  const B=n=>bones[defs.findIndex(d=>d.n===n)];
  const head=B('head'),hp=defs[defs.findIndex(d=>d.n==='head')].p;
  // Augen und Waffen hängen am Kopfknochen
  for(const sx of [-1,1]){
    const e=new THREE.Mesh(new THREE.SphereGeometry(.017*H,12,10),boarEyeMat);e.position.set(sx*m.eye[0]-0,m.eye[1]-hp[1],m.eye[2]-hp[2]);e.raycast=noRay;head.add(e);
    if(m.tusk>0){const tt=m.tusk,[bx,by,bz]=m.tuskBase,X=sx,o=new THREE.Vector3(0,-hp[1],-hp[2]);
      const V=(a,b,c)=>new THREE.Vector3(a,b,c).add(o);
      const lower=horn([V(X*bx,by-.01,bz),V(X*(bx+.03*tt),by+.035*tt,bz-.005),V(X*(bx+.045*tt),by+.075*tt,bz-.035*tt),V(X*(bx+.04*tt),by+.1*tt,bz-.07*tt)],.013*Math.max(.6,tt));
      const upper=horn([V(X*(bx-.005),by+.03,bz-.02),V(X*(bx+.02*tt),by+.045*tt,bz-.03),V(X*(bx+.03*tt),by+.06*tt,bz-.05*tt)],.009*Math.max(.6,tt),10);
      for(const hg of [lower,upper]){const hm=new THREE.Mesh(hg,boarTuskMat);hm.raycast=noRay;head.add(hm)}}
  }
  // Trefferkörper (unsichtbar) an den Knochen – schnell und mit klaren Zonen
  const prox=(bone,zone,rx,ry,rz,x,y,z)=>{const p=new THREE.Mesh(SPH,hitProxyMat);p.scale.set(rx,ry,rz);p.position.set(x,y,z);p.userData.zone=zone;bone.add(p)};
  const sp=B('spine'),nk=B('neck');
  prox(sp,'body',.24,.26,.5,0,0,.06);prox(sp,'body',.26,.3,.28,0,.02,.3);
  prox(nk,'neck',.2,.25,.18,0,0,.1);
  prox(head,'head',.16*H,.17*H,.24*H,0,-.05*H,.12*H);
  for(const [i,d] of defs.entries()){if(d.side===undefined)continue;const c=defs[d.par].p;const mid=[(d.seg[0][0]+d.seg[1][0])/2-d.p[0],(d.seg[0][1]+d.seg[1][1])/2-d.p[1],(d.seg[0][2]+d.seg[1][2])/2-d.p[2]];
    const len=Math.hypot(d.seg[1][0]-d.seg[0][0],d.seg[1][1]-d.seg[0][1],d.seg[1][2]-d.seg[0][2]);prox(bones[i],'leg',d.lower?.045:.08,len/2,d.lower?.045:.09,mid[0],mid[1],mid[2])}
  const legs=[];for(const [i,d] of defs.entries())if(d.n==='hip')legs.push({hip:bones[i],knee:bones[i+1],hb:0,kb:0,front:!!d.front});
  const ageLabel=k.young?'Jungtier':k.yearling?'einjährig':{jung:'jung',mittel:'mittelalt',alt:'alt'}[age];
  return {g,t,k,kk,s,age,lvl,ageLabel,kg,legs,hp:nk,hd:head,ears:[],tail:B('tail'),torso:new THREE.Object3D(),shells,
    vital:{c:new THREE.Vector3(0,.52,.2),r:.17},phase:R(0,1),state:'walk',v:0,fall:0,side:1,wait:0,wpLeft:0,target:null,after:'walk',
    wounded:false,limp:-1,leader:null,off:null,known:false,sT:R(2,6),sich:0,scented:false,blood:0,startleIn:0,removed:false,hitWhat:'',
    pauseT:R(4,9),fleeDist:0,verhoffAt:R(25,60),verhofft:false,aware:0,react:null,yawRate:0,earT:R(1,4),earK:0,breath:R(0,6),home:null,dropType:'run',harvested:false,lookY:0};
}
// Fell nur in der Nähe zeichnen (Leistung)
function boarLOD(){for(const a of animals){if(!a.shells)continue;const d=a.g.position.distanceTo(cam.position)*(fov/60),on=d<55;if(a.shells[0].visible!==on)a.shells.forEach(s=>s.visible=on)}}
