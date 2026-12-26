'use strict';
// ===================== Revier (Test): Kiesplatz vor der Jagdlodge – NUR im Testordner bei test/?revier=1 =====================
// Unregelmäßiger Kies mit Fahrspuren, am Rand weich in die Wiese und in die Zufahrt auslaufend, Einfassung aus Natursteinen (Textur des Lodge-Sockels), Rundholzzaun, Holzstapel, alte Laterne.
// Alles in Weltmaßen. Drei Formen (Kies, Steine, Holz) plus Laternenglas, je ein Zeichenaufruf. Aufbau und Hindernisse holt sich revier_lodge.js. Kein eigener globaler Name: REVIER.PARKPLATZ.
REVIER.PARKPLATZ=(()=>{
const R0=REVIER,P={},smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},rn=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const ns=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);return (rn(i,j)*(1-u)+rn(i+1,j)*u)*(1-v)+(rn(i,j+1)*(1-u)+rn(i+1,j+1)*u)*v};
const STELL=P.STELL=[[-28,-443],[-23.8,-443],[-19.6,-443]];
// Umriss (x,z): im Norden offen zur Zufahrt
const UM=[[-31.2,-440.6],[-29.2,-439.7],[-24,-439.5],[-18.5,-439.7],[-15.9,-440.7],[-15.2,-443.6],[-15.6,-447.4],[-17.4,-450.4],[-22,-451.6],[-26.2,-452.9],[-28.6,-455.4],[-31.4,-455.6],[-32.2,-452.2],[-31.7,-447.6]];
// Abstand zum Rand in Metern, innen positiv, ausgefranst
const rand=P.rand=(x,z)=>{if(x<-36||x>-12||z<-459||z>-436)return -9;let d=1e9,im=false;for(let i=0,j=UM.length-1;i<UM.length;j=i++){const [ax,az]=UM[j],[bx,bz]=UM[i],t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2)));d=Math.min(d,Math.hypot(x-ax-(bx-ax)*t,z-az-(bz-az)*t));if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)im=!im}
  return (im?d:-d)+(ns(x*.9,z*.9)-.5)*1.1+(ns(x*2.7+9,z*2.7)-.5)*.5};
// Zaun: Süd- und Ostseite, dicke Pfosten
const ZAUN=[[-31.6,-439.1],[-29.1,-438.5],[-26.5,-438.3],[-23.9,-438.35],[-21.3,-438.3],[-18.7,-438.5],[-16.2,-439.0],[-14.5,-440.8],[-14.0,-443.4],[-14.2,-446.0],[-14.8,-448.6]];
const STAPEL=[-15.25,-444.4],LAT=[-16.3,-440.4];
// Hindernisse als Quader im Hausmaß (e.lokal)
P.hindernisse=e=>{const L=[],q=(x0,x1,z0,z1,y1)=>{const a=e.lokal(x0,z0),b=e.lokal(x1,z1);L.push({x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z),y0:0,y1})};
  for(let i=0;i+1<ZAUN.length;i++){const [ax,az]=ZAUN[i],[bx,bz]=ZAUN[i+1];for(let k=0;k<3;k++){const x0=ax+(bx-ax)*k/3,x1=ax+(bx-ax)*(k+1)/3,z0=az+(bz-az)*k/3,z1=az+(bz-az)*(k+1)/3;q(Math.min(x0,x1)-.1,Math.max(x0,x1)+.1,Math.min(z0,z1)-.1,Math.max(z0,z1)+.1,1.1)}}
  q(STAPEL[0]-.4,STAPEL[0]+.4,STAPEL[1]-1.3,STAPEL[1]+1.3,1);q(LAT[0]-.12,LAT[0]+.12,LAT[1]-.12,LAT[1]+.12,2);return L};
// Hier wächst nichts; am Rand bleibt Gras stehen und zwischen den Spuren kommen einzelne Halme durch
P.kahl=(x,z)=>{const v=rand(x,z);if(v<.35)return false;if(v<1.3)return rn(Math.round(x*7),Math.round(z*7))>.28;return true};
function kiesBild(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=R0.zufall(812);x.fillStyle='#8a8072';x.fillRect(0,0,512,512);
  for(let i=0;i<5200;i++){const g=r()<.12,s=g?5+r()*6:1.6+r()*3.6,X=r()*512,Y=r()*512,v=96+r()*120,w=(r()-.4)*22,an=r()*3.14,q=.6+r()*.35;for(const dx of [0,X<12?512:X>500?-512:0])for(const dy of [0,Y<12?512:Y>500?-512:0]){if((dx||dy)&&!(X+dx>-12&&X+dx<524&&Y+dy>-12&&Y+dy<524))continue;
      x.fillStyle='rgba(38,32,24,.55)';x.beginPath();x.ellipse(X+dx+s*.18,Y+dy+s*.28,s,s*q,an,0,7);x.fill();x.fillStyle='rgb('+(v+w|0)+','+(v+w*.3|0)+','+(v-w*.7-8|0)+')';x.beginPath();x.ellipse(X+dx,Y+dy,s*.92,s*q*.9,an,0,7);x.fill();x.fillStyle='rgba(255,250,238,.16)';x.beginPath();x.ellipse(X+dx-s*.2,Y+dy-s*.25,s*.45,s*q*.4,an,0,7);x.fill()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const U={uLat:{value:0},uLp:{value:new THREE.Vector3()}};
// warmes Laternenlicht direkt in den Flächen (wie bei den Straßenlaternen, kein aufgesetzter Schein)
function licht(m,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vPk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPk=position;');
    s.fragmentShader='varying vec3 vPk;uniform float uLat;uniform vec3 uLp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(k==='k'?'diffuseColor.rgb*=mix(1.,.62+.24*vColor.r,smoothstep(.62,.85,diffuseColor.b));':'')+'{vec3 d=vPk-uLp;float e=9./(9.+dot(d,d));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.38)*(e*e*uLat);}')};m.customProgramCacheKey=()=>'parkplatz'+k;if(typeof JL!=='undefined')JL.patch(m,'s');return m}
P.bauen=T=>{// T(datei) lädt eine Textur der Lodge
  const G=new THREE.Group();G.name='rv_parkplatz';const y0=(x,z)=>heightAt(x,z),r=R0.zufall(5521);
  // Kies: Raster 0,3 m, Deckkraft und Farbe je Eckpunkt
  {const X0=-34,X1=-13,Z0=-458,Z1=-437.6,s=.3,nx=Math.round((X1-X0)/s),nz=Math.round((Z1-Z0)/s),p=[],c=[],u=[],n=[],ix=[],id=new Int32Array((nx+1)*(nz+1)).fill(-1),wert=[];
    const spur=(x,z)=>{let t=0;for(const [sx,sz] of STELL){const w=(ns(z*.35,sx)-.5)*.35;for(const o of [-.78,.78]){const d=Math.abs(x-sx-o-w);t=Math.max(t,(1-smooth(.12,.42,d))*(1-smooth(-446.5,-450.8,z)*0)*smooth(-453,-450.5,z)*(1-smooth(sz+2.2,sz+3,z)))}}
      // Fahrgasse entlang der Zufahrt
      for(const o of [-.8,.8]){const m=-450.3-(x+24)*.12+Math.sin(x*.5)*.2;t=Math.max(t,(1-smooth(.15,.55,Math.abs(z-m-o)))*smooth(-31.5,-28,x)*(1-smooth(-19.5,-17,x))*.8)}return t};
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*s,z=Z0+j*s,v=rand(x,z);if(v<-.9)continue;id[j*(nx+1)+i]=p.length/3;p.push(x,y0(x,z)+.028,z);n.push(0,1,0);u.push(x/1.7,z/1.7);const t=spur(x,z),gr=ns(x*.6+3,z*.6)*.16+ns(x*3,z*3)*.12,mo=(1-t)*smooth(.52,.8,ns(x*.8+20,z*.55))*.55+(1-smooth(.2,1.6,v))*.55*smooth(1,2.6,R0.wegAbst(x,z)),h=.88+gr+t*.10;
        c.push(h*(1-.42*mo),h*(1-.18*mo)*.985,h*(1-.58*mo)*.94,smooth(-.7,.55,v)*(1-.35*mo))}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i,a=id[k],b=id[k+1],d=id[k+nx+1],e=id[k+nx+2];if(a<0||b<0||d<0||e<0)continue;ix.push(a,d,b,b,d,e)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);
    const m=new THREE.Mesh(g,licht(new THREE.MeshLambertMaterial({map:kiesBild(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),'k'));m.receiveShadow=true;m.renderOrder=-1;G.add(m)}
  const form=(map,k)=>{const A={p:[],n:[],c:[],u:[]};return {A,add(g,m,f){const N=new THREE.Matrix3().getNormalMatrix(m),q=new THREE.Vector3(),P0=g.attributes.position,N0=g.attributes.normal,U0=g.attributes.uv,I=g.index;for(let i=0;i<(I?I.count:P0.count);i++){const j=I?I.getX(i):i;q.fromBufferAttribute(P0,j).applyMatrix4(m);A.p.push(q.x,q.y,q.z);q.fromBufferAttribute(N0,j).applyMatrix3(N).normalize();A.n.push(q.x,q.y,q.z);A.c.push(...f);A.u.push(U0.getX(j),U0.getY(j))}},
    fertig(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A.u,2));const m=new THREE.Mesh(g,licht(new THREE.MeshLambertMaterial({map,vertexColors:true}),k));m.castShadow=m.receiveShadow=true;G.add(m)}}};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),M=(p,q,s)=>new THREE.Matrix4().compose(p,q||new THREE.Quaternion(),s||V(1,1,1)),E=(a,b,c)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,c));
  // Natursteine: an Süd- und Ostseite dicht, im Westen einzelne, im Norden offen
  {const F=form(T('fels.jpg'),'s'),ST=[0,1,2,3].map(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,D=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!D.has(k))D.set(k,.82+r()*.3);const f=D.get(k),y=p.getY(i)*f;p.setXYZ(i,p.getX(i)*f,Math.max(-.6,Math.min(.62,y)),p.getZ(i)*f)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+p.getY(i)*.5)*.22+r()*.002,(p.getZ(i)+p.getY(i)*.7)*.22);return g});
    let rest=0;for(let i=0;i<UM.length;i++){const [ax,az]=UM[i],[bx,bz]=UM[(i+1)%UM.length],L=Math.hypot(bx-ax,bz-az),nord=(az+bz)/2<-448.4,west=(ax+bx)/2<-30.8&&!nord;let t=rest;while(t<L){const b=.24+r()*.2;if(!nord&&!(west&&r()<.45)){const x=ax+(bx-ax)*t/L+(r()-.5)*.16,z=az+(bz-az)*t/L+(r()-.5)*.16,h=.17+r()*.1,f=.78+r()*.34;F.add(ST[Math.floor(r()*4)],M(V(x,y0(x,z)+h*.38,z),E((r()-.5)*.2,Math.atan2(bx-ax,bz-az)+(r()-.5)*.5,(r()-.5)*.2),V(.2+r()*.09,h*1.3,b)),[f,f*.98,f*.94])}t+=b*1.72}rest=t-L}
    for(const [x,z,s] of [[-31.9,-447.2,.42],[-32.5,-446.5,.26],[-15,-449.6,.38],[-14.6,-450.3,.24]]){const f=.8+r()*.2;F.add(ST[0],M(V(x,y0(x,z)+s*.3,z),E(.1,r()*6,0),V(s*1.2,s*.85,s)),[f,f,f*.95])}F.fertig()}
  // Rundholz: Zaun, Holzstapel, Laternenpfahl
  {const F=form(T('stamm.jpg'),'h'),stamm=(a,b,r1,r2,f,seg=9)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r2,r1,l,seg,1);{const u=g.attributes.uv,k=r()*3,nm=g.attributes.normal;for(let i=0;i<u.count;i++)Math.abs(nm.getY(i))>.9?u.setXY(i,k,k):u.setXY(i,u.getX(i)*.6+k,u.getY(i)*l*.55+k)}F.add(g,M(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())),f)};
    const ho=k=>{const f=(.74+r()*.26)*(k||1);return [f*.97,f*.96,f*.92]},PF=ZAUN.map(([x,z])=>{const y=y0(x,z),h=1.12+r()*.12,a=V(x,y-.25,z),b=V(x+(r()-.5)*.09,y+h,z+(r()-.5)*.09);stamm(a,b,.14+r()*.02,.125+r()*.015,ho(.92),10);return {a,b,y}});
    for(let i=0;i+1<PF.length;i++)for(const h of [.46,.92]){const p=PF[i],q=PF[i+1],w=()=>(r()-.5)*.09,a=V(p.a.x,p.y+h+w(),p.a.z),b=V(q.a.x,q.y+h+w(),q.a.z),d=b.clone().sub(a).normalize().multiplyScalar(.16);stamm(a.sub(d),b.add(d),.075,.06,ho(),8)}
    {const [sx,sz]=STAPEL,y=y0(sx,sz);for(const z of [-1.28,1.28])stamm(V(sx,y-.1,sz+z),V(sx+.03,y+1.12,sz+z),.05,.045,ho(.8),7);for(const x of [-.2,.2])stamm(V(sx+x,y+.05,sz-1.35),V(sx+x,y+.05,sz+1.35),.05,.05,ho(.7),7);
      for(let j=0;j<6;j++)for(let i=0;i<15-(j%2);i++){const q=.074+r()*.018,z=sz-1.14+(i+(j%2)*.5)*.163;if(j===5&&r()<.3)continue;const dx=(r()-.5)*.07,k=ho(1.12);stamm(V(sx-.33+dx,y+.17+j*.148,z),V(sx+.33+dx,y+.17+j*.148,z+(r()-.5)*.02),q,q,k,7)}}
    {const [x,z]=LAT,y=y0(x,z),sch=[.16,.15,.15];stamm(V(x,y-.2,z),V(x,y+2.35,z),.09,.075,ho(.85),9);stamm(V(x+.05,y+2.18,z),V(x-.62,y+2.26,z),.04,.035,ho(.8),7);stamm(V(x,y+1.72,z),V(x-.4,y+2.2,z),.032,.03,ho(.8),7);
      const lx=x-.55,ly=y+1.83;stamm(V(lx,ly+.29,z),V(lx,ly+.41,z),.01,.01,sch,5);stamm(V(lx,ly+.19,z),V(lx,ly+.29,z),.125,.03,sch,8);stamm(V(lx,ly-.16,z),V(lx,ly-.12,z),.11,.10,sch,8);for(let k=0;k<4;k++){const a=k*1.571+.78,q=V(Math.cos(a)*.085,0,Math.sin(a)*.085);stamm(V(lx+q.x,ly-.13,z+q.z),V(lx+q.x,ly+.2,z+q.z),.009,.009,sch,4)}
      const gl=new THREE.Mesh(new THREE.CylinderGeometry(.075,.07,.3,8),P.glas=new THREE.MeshLambertMaterial({color:0xbfae86,emissive:0xffb258,emissiveIntensity:0}));gl.position.set(lx,ly+.035,z);G.add(gl);U.uLp.value.set(lx,ly-.1,z)}
    F.fertig()}
  G.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false});G.updateMatrixWorld(true);return G};
P.takt=a=>{U.uLat.value=a<.03?0:a*2.2;if(P.glas)P.glas.emissiveIntensity=a*1.4};
return P})();
