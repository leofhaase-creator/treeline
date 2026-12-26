'use strict';
// ===================== Kein Schneefall unter Dächern (nur Testordner) =====================
// Von jedem Dach wird einmal eine kleine Höhenkarte gerechnet (von oben gesehen). Der Schnee-Shader aus jahreslauf.js blendet damit jede Flocke aus,
// die unter dem Dach wäre. Draußen schneit es weiter, auch durchs Fenster zu sehen. Gilt für alles, was sich in SCHNEEFREI.quellen einträgt.
//   SCHNEEFREI.quellen.push(()=>[{key, G, modell}])   key = gleiche Form → gleiche Karte, G = Lage im Spiel, modell = Object3D mit den Netzen (Raum von G)
const SCHNEEFREI=(()=>{
const N=48,PL_N=4,D={quellen:[],karten:new Map()};
const daten=new Uint8Array(N*N*PL_N*4),tex=new THREE.DataTexture(daten,N,N*PL_N,THREE.RGBAFormat);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.flipY=false;
const U={uDT:{value:tex},uDL:{value:Array.from({length:PL_N},()=>new THREE.Vector4())},uDM:{value:Array.from({length:PL_N},()=>new THREE.Vector4())},uDN:{value:0},uDD:{value:Array.from({length:PL_N},()=>new THREE.Vector2(1,0))}};
// Höhenkarte: je Feld die größte Höhe eines Dreiecks darüber (0 = frei). Nur Flächen ab 1,7 m zählen.
function karte(modell,G){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),M=new THREE.Matrix4(),T=[],v=new THREE.Vector3();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  modell.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;M.multiplyMatrices(inv,o.matrixWorld);
    const f=p.normalized?({Int16Array:32767,Uint16Array:65535,Int8Array:127,Uint8Array:255}[(p.array||p.data.array).constructor.name]||1):1,P=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){v.set(p.getX(i)/f,p.getY(i)/f,p.getZ(i)/f).applyMatrix4(M);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
    for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>(ix?ix.getX(i+k):i+k)*3);if(Math.max(P[t[0]+1],P[t[1]+1],P[t[2]+1])<1.7)continue;const q=[];for(const k of t)q.push(P[k],P[k+1],P[k+2]);T.push(q);for(let k=0;k<9;k+=3){x0=Math.min(x0,q[k]);x1=Math.max(x1,q[k]);z0=Math.min(z0,q[k+2]);z1=Math.max(z1,q[k+2])}}});
  if(!T.length)return null;const c=Math.max(x1-x0,z1-z0)/(N-2)||.1;x0-=c;z0-=c;const H=new Float32Array(N*N);
  for(const q of T){const [ax,ay,az,bx,by,bz,cx,cy,cz]=q,d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-7)continue;
    const i0=Math.max(0,Math.floor((Math.min(ax,bx,cx)-x0)/c-.5)),i1=Math.min(N-1,Math.ceil((Math.max(ax,bx,cx)-x0)/c)),j0=Math.max(0,Math.floor((Math.min(az,bz,cz)-z0)/c-.5)),j1=Math.min(N-1,Math.ceil((Math.max(az,bz,cz)-z0)/c));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+(i+.5)*c,z=z0+(j+.5)*c,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,w=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,r=1-u-w;if(u<-.02||w<-.02||r<-.02)continue;const y=u*ay+w*by+r*cy;if(y>H[j*N+i])H[j*N+i]=y}}
  const B=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const h=Math.max(0,Math.min(.9999,H[i]/32))*256,a=Math.floor(h);B[i*4]=a;B[i*4+1]=Math.floor((h-a)*256);B[i*4+3]=255}
  return {B,H,x0,z0,c}}
const VS='uniform sampler2D uDT;uniform vec4 uDL['+PL_N+'];uniform vec4 uDM['+PL_N+'];uniform vec2 uDD['+PL_N+'];\n'+
  'float unterDach(vec3 w){for(int i=0;i<'+PL_N+';i++){vec4 L=uDL[i],M=uDM[i];if(M.w<.5)continue;vec2 d=w.xz-L.xz,c=uDD[i];vec2 l=vec2(d.x*c.x-d.y*c.y,d.x*c.y+d.y*c.x);vec2 q=(l-M.xy)/M.z;if(q.x<0.||q.y<0.||q.x>=1.||q.y>=1.)continue;'+
  'vec4 t=texture2D(uDT,vec2(q.x,(q.y+float(i))/'+PL_N+'.));float h=(t.r*255.+t.g*255./256.)/8.;if(h>.01&&w.y<L.y+h)return 0.;}return 1.;}\n';
let an=false,belegt=[],zeit=0;
function einbau(){if(an||typeof JL==='undefined'||!JL.fall)return an;const F=JL.fall();if(!F)return false;const m=F.material;Object.assign(m.uniforms,U);
  m.vertexShader=VS+m.vertexShader.replace('vA=smoothstep(','vA=unterDach(w)*smoothstep(');m.needsUpdate=true;an=true;return true}
// Die vier nächsten Dächer in den Shader legen (alle 0,25 s, Karten einzeln rechnen)
function takt(jetzt){if(typeof JL==='undefined'||!(JL.schneitHeute()||an)||typeof cam==='undefined')return;if(!einbau()||jetzt-zeit<250)return;zeit=jetzt;const c=cam.position,L=[];
  for(const f of D.quellen){let q;try{q=f()}catch(e){continue}for(const e of q||[])if(e&&e.G&&e.modell){const p=e.G.position,d=Math.hypot(p.x-c.x,p.z-c.z);if(d<60)L.push([d,e])}}
  L.sort((a,b)=>a[0]-b[0]);let n=0,gerechnet=false;
  for(const [,e] of L){if(n>=PL_N)break;let k=D.karten.get(e.key);if(k===undefined){if(gerechnet)continue;gerechnet=true;try{k=karte(e.modell,e.G)}catch(x){console.warn('Dachkarte',e.key,x);k=null}D.karten.set(e.key,k)}if(!k)continue;
    if(belegt[n]!==e.key){daten.set(k.B,n*N*N*4);belegt[n]=e.key;tex.needsUpdate=true}
    const w=new THREE.Vector3().setFromMatrixPosition(e.G.matrixWorld),r=new THREE.Euler().setFromRotationMatrix(e.G.matrixWorld,'YXZ').y;U.uDL.value[n].set(w.x,w.y,w.z,0);U.uDD.value[n].set(Math.cos(r),Math.sin(r));U.uDM.value[n].set(k.x0,k.z0,k.c*N,1);n++}
  D.nah=n;for(;n<PL_N;n++)U.uDM.value[n].w=0}
D.takt=takt;D.U=U;D.N=N;
// Wie im Shader, für Prüfungen: liegt der Punkt unter einem Dach?
D.unter=(x,y,z)=>{for(let i=0;i<PL_N;i++){const L=U.uDL.value[i],M=U.uDM.value[i],c=U.uDD.value[i];if(M.w<.5)continue;const dx=x-L.x,dz=z-L.z,a=((dx*c.x-dz*c.y)-M.x)/M.z,b=((dx*c.y+dz*c.x)-M.y)/M.z;if(a<0||b<0||a>=1||b>=1)continue;const o=(i*N*N+Math.floor(b*N)*N+Math.floor(a*N))*4,h=(daten[o]+daten[o+1]/256)/8;if(h>.01&&y<L.y+h)return true}return false};
// Überdachte Kanzeln: die drei festen und selbst gebaute
D.quellen.push(()=>typeof HS!=='undefined'&&HS.kg&&isIsle()?HS.kg.map((g,i)=>({key:'kanzel'+(ISLE.kanz[i]&&ISLE.kanz[i].typ||i),G:g,modell:g})):[]);
D.quellen.push(()=>{const L=[];if(typeof BAU!=='undefined'&&isIsle())for(const [id,v] of BAU.S.obj){const o=BAU.obj.find(q=>q.id===id)||(BAU.fest||[]).find(q=>q.id===id);if(o&&o.fertig&&BAU.TYP[o.typ].art==='hochsitz')L.push({key:'kanzel'+o.typ,G:v.G,modell:v.real})}return L});
{const _t=tdTick;tdTick=function(){const r=_t.apply(this,arguments);try{takt(performance.now())}catch(e){if(!D.fehler){D.fehler=e;console.error('Dach',e)}}return r}}
return D})();
