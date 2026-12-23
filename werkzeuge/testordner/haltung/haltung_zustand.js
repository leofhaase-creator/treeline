'use strict';
// ===================== Wild-Haltung, Teil 3: mit Decke, aufgebrochen, aus der Decke geschlagen (erweitert HALTUNG) =====================
(()=>{
const {V,geruest,grund,basis}=HALTUNG._,M4=()=>new THREE.Matrix4(),FC=new Map();
// ---------- Fleisch und Knochen folgen der Haltung ----------
// anatomie.js hängt jedes Teilstück starr an EINEN Knochen (vermessen im Stehen). Gestreckte Hinterläufe reißen dann Lücken zwischen Keule und Becken.
// Hier entsteht das Wildbret aus der Hautform selbst: ohne Haupt, Wedel und untere Läufe, etwas nach innen gesetzt, eingeteilt nach derselben Regel
// (cutAt aus anatomie.js) wie Gewicht und Wert. Wirbel, Rippen und Filet bekommen die Knochen-Gewichte der Haut an ihrer Stelle. Alle Teile tragen dieselben
// Kennzeichen (userData.cut/mus/ana/part): wkLook aus wildkammer.js versteckt und färbt sie weiter, danach nachLook(tier) für die Fleischfarbe.
const STARR=/^(schaedel|gehirn|keule|vlauf|becken)$/,INNEN=/^(herz|lungeL|lungeR|drossel|zwerch|leber|magen|milz|niere|gescheide|gehirn)$/;
// Am Haken hängt eine eigene Kopie, auf die nie geschossen wird: dort die neuen Knochen vom Aufbrechen statt der alten Formen (ohne AUFBRUCH, z. B. auf der Prüfseite, bleiben die alten)
function neueKnochen(a){const R=typeof AUFBRUCH!=='undefined'&&AUFBRUCH._.roentgen;if(!R||!R.tauschen(a.g))return;a.anaParts=[];a.g.traverse(o=>{if(o.isMesh&&o.userData.neu)a.anaParts.push(o)})}
function fleisch(a){if(a._fleisch)return a._fleisch;if(typeof ANA==='undefined')return null;const H=geruest(a);if(!H)return null;ANA.attach(a);if(!a.anaParts)return null;neueKnochen(a);
  const jetzt=new Map(H.L.map(b=>[b,[b.position.clone(),b.quaternion.clone()]])),haut=H.haut,sk=haut.skeleton,g=haut.geometry,key=g.uuid+a.kk;let C=FC.get(key);
  if(!C){grund(H);basis(H);const P=g.attributes.position,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,n=P.count,F=['X','Y','Z','W'];
    const BM=sk.bones.map((b,i)=>M4().multiplyMatrices(b.matrixWorld,sk.boneInverses[i]).multiply(haut.bindMatrix)),pos=new Float32Array(n*3),v=V(0,0,0),t=V(0,0,0),o=V(0,0,0);
    for(let i=0;i<n;i++){v.fromBufferAttribute(P,i);o.set(0,0,0);for(const f of F){const w=SW['get'+f](i);if(w)o.addScaledVector(t.copy(v).applyMatrix4(BM[SI['get'+f](i)]),w)}pos[i*3]=o.x;pos[i*3+1]=o.y;pos[i*3+2]=o.z}
    // grobes Raster zum Suchen
    const z=(H.src==='fox'?.035:.07),R=new Map(),kk=(x,y,q)=>Math.round(x/z)+','+Math.round(y/z)+','+Math.round(q/z);for(let i=0;i<n;i++){const k=kk(pos[i*3],pos[i*3+1],pos[i*3+2]);let l=R.get(k);if(!l)R.set(k,l=[]);l.push(i)}
    const nah=(p,m)=>{const L=[];for(let r=1;r<6&&L.length<m;r++){L.length=0;const X=Math.round(p.x/z),Y=Math.round(p.y/z),Q=Math.round(p.z/z);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++)for(const i of R.get((X+a)+','+(Y+b)+','+(Q+c))||[]){const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;L.push([d,i])}}L.sort((a,b)=>a[0]-b[0]);return L.slice(0,m)};
    const idx=new Map(sk.bones.map((b,i)=>[b,i])),A=M4(),e=A.elements;
    C={};const mach=(m)=>{if(C[m.geometry.uuid])return;const G=m.geometry.clone(),p=G.attributes.position,nn=G.attributes.normal,k=p.count,si=new Uint16Array(k*4),sw=new Float32Array(k*4),W=m.matrixWorld;
      const sn=m.userData.part==='hals'||m.userData.part==='brustw'||m.userData.part==='lende',N3=new THREE.Matrix3(),nor=V(0,0,0);
      for(let i=0;i<k;i++){v.fromBufferAttribute(p,i).applyMatrix4(W);const L=nah(v,sn?24:9),w=new Map();if(innen&&L.length)innen(v,L[0][1]);for(const [d,j] of L){const q=1/(d+2e-4);for(const f of F){const x=SW['get'+f](j);if(x)w.set(SI['get'+f](j),(w.get(SI['get'+f](j))||0)+x*q)}}
        const T=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),s=T.reduce((q,x)=>q+x[1],0)||1;e.fill(0);T.forEach(([b,x],q)=>{si[i*4+q]=b;sw[i*4+q]=x/s;const m2=BM[b].elements;for(let c=0;c<16;c++)e[c]+=m2[c]*x/s});if(!T.length){si[i*4]=idx.get(m.parent)||0;sw[i*4]=1;A.copy(BM[si[i*4]])}
        if(nn){nor.fromBufferAttribute(nn,i).transformDirection(W)}A.invert();v.applyMatrix4(A);p.setXYZ(i,v.x,v.y,v.z);if(nn){nor.transformDirection(A);nn.setXYZ(i,nor.x,nor.y,nor.z)}}
      G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));C[m.geometry.uuid]=G};
    // Wildbret aus der Haut
    let innen=null;
    const D=a.anaD,MU=D&&D.mus;C.teile=[];if(MU){const Lb=MU.Lb,NN=g.attributes.normal,gr=sk.bones.map(b=>H.gruppeVon(b)),kl=new Array(n).fill(null),tot=new Uint8Array(n),nr=new Float32Array(n*3),nv=V(0,0,0),nt=V(0,0,0);
      for(let i=0;i<n;i++){let mw=0,mb=0;nv.set(0,0,0);v.fromBufferAttribute(NN,i);for(const f of F){const w=SW['get'+f](i),b=SI['get'+f](i);if(!w)continue;if(w>mw){mw=w;mb=b}nv.addScaledVector(nt.copy(v).transformDirection(BM[b]),w)}nv.normalize();nr[i*3]=nv.x;nr[i*3+1]=nv.y;nr[i*3+2]=nv.z;
        const q=gr[mb];if(/^(k|o0|o1|w)$/.test(q)||/^[vh][LR][34]$/.test(q)){tot[i]=1;continue}
        for(const d of [.02,.035,.055,.08,.11]){const k=MU.cutAt(pos[i*3]-nv.x*d*Lb,pos[i*3+1]-nv.y*d*Lb,pos[i*3+2]-nv.z*d*Lb);if(k&&k!=='filet'){kl[i]=k;break}}}
      const I=g.index?g.index.array:null,nT=(I?I.length:n)/3,T=[];for(let t0=0;t0<nT;t0++){const q=[0,1,2].map(k=>I?I[t0*3+k]:t0*3+k);if(q.filter(i=>tot[i]).length<2)T.push(q)}
      innen=(q,j)=>{const x=nr[j*3],y=nr[j*3+1],z1=nr[j*3+2],d=(q.x-pos[j*3])*x+(q.y-pos[j*3+1])*y+(q.z-pos[j*3+2])*z1+(H.src==='boar'?.05:.032)*Lb;if(d>0&&d<.3*Lb){q.x-=x*d;q.y-=y*d;q.z-=z1*d}};   // Knochen, die an der Haut anstehen, unter das Wildbret schieben
      // Lücken füllen, Grenzen glätten
      for(let z0=0;z0<40;z0++){let o1=0;for(const q of T){const k=q.map(i=>kl[i]).find(Boolean);if(!k){o1++;continue}for(const i of q)if(!kl[i]){kl[i]=k;o1++}}if(!o1)break}
      const nb=new Map();for(const q of T)for(let k=0;k<3;k++){let l=nb.get(q[k]);if(!l)nb.set(q[k],l=[]);l.push(q[(k+1)%3],q[(k+2)%3])}
      for(let z0=0;z0<2;z0++){const neu=kl.slice();for(const [i,l] of nb){const c=new Map([[kl[i],1.5]]);for(const j of l)c.set(kl[j],(c.get(kl[j])||0)+1);neu[i]=[...c].sort((x,y)=>y[1]-x[1])[0][0]}for(let i=0;i<n;i++)kl[i]=neu[i]}
      // offene Enden (Hals, Hessen, Wedel) schließen: Randkanten suchen, Deckel mit Mittelpunkt
      const ek=i=>Math.round(pos[i*3]/Lb*2e3)+','+Math.round(pos[i*3+1]/Lb*2e3)+','+Math.round(pos[i*3+2]/Lb*2e3),kan=new Map();for(const q of T)for(let k=0;k<3;k++){const x=q[k],y=q[(k+1)%3],A1=ek(x),B1=ek(y);if(A1===B1)continue;const key=A1<B1?A1+'|'+B1:B1+'|'+A1;kan.has(key)?kan.set(key,null):kan.set(key,[x,y,A1,B1])}
      const rand=[...kan.values()].filter(Boolean),ab=new Map();for(const e1 of rand)ab.set(e1[2],e1);const ringe=[];const benutzt=new Set();for(const e1 of rand){if(benutzt.has(e1))continue;const L=[];let e2=e1;while(e2&&!benutzt.has(e2)){benutzt.add(e2);L.push(e2);e2=ab.get(e2[3])}if(L.length>5)ringe.push(L)}
      const dick=(H.src==='boar'?.022:H.src==='fox'?.02:.013),roh=P,rn=NN,xp=[],mass=V(0,0,0).fromBufferAttribute(P,0),welt=V(pos[0],pos[1],pos[2]);
      // Maßstab Rohraum → Körper-Raum aus der Größe beider Punktwolken
      const br=new THREE.Box3().setFromBufferAttribute(P),bw=new THREE.Box3().setFromArray(pos),sk1=br.getSize(V(0,0,0)).length()/bw.getSize(V(0,0,0)).length(),tief1=dick*Lb*sk1;
      const eben=new Map(),off=(i,o)=>{const x=rn.getX(i),y=rn.getY(i),z1=rn.getZ(i),l=Math.hypot(x,y,z1)||1,q=gr[SI.getX(i)],d=tief1*(q==='n'?1.7:/2$/.test(q)?.5:1);return o.set(roh.getX(i)-x/l*d,roh.getY(i)-y/l*d,roh.getZ(i)-z1/l*d)},gleich=new Map();for(let i=0;i<n;i++){const k=ek(i);let l=gleich.get(k);if(!l)gleich.set(k,l=[]);l.push(i)}
      for(const R1 of ringe){const c=V(0,0,0),pp=R1.map(e1=>off(e1[0],V(0,0,0)));for(const q of pp)c.add(q);c.divideScalar(pp.length);const no=V(0,0,0);for(let i=0;i<pp.length;i++)no.add(pp[i].clone().sub(c).cross(pp[(i+1)%pp.length].clone().sub(c)));no.normalize();
        R1.forEach((e1,i)=>{const q=pp[i].addScaledVector(no,-pp[i].clone().sub(c).dot(no));for(const j of gleich.get(e1[2])||[e1[0]])eben.set(j,q)})}   // Schnittflächen glatt statt gezackt
      // Träger und Wedelansatz gerade abschneiden: was über die Schnittebene ragt, wird darauf gelegt und folgt nur noch dem Knochen davor
      const fest1=new Map(),bi=b=>V(0,0,0).setFromMatrixPosition(M4().copy(sk.boneInverses[idx.get(b)]).invert()).applyMatrix4(M4().copy(haut.bindMatrix).invert()),K=H.B,hz=K.hals[K.hals.length-1];
      const kappe=(p0,p1,f,an,re)=>{const d=p1.clone().sub(p0),l=d.length();d.normalize();const o=V(0,0,0);for(const q of T){if(re&&!q.some(i=>re.test(gr[SI.getX(i)])||tot[i]))continue;for(const i of q){if(re&&/^h/.test(gr[SI.getX(i)]))continue;off(i,o).sub(p0);const x=o.dot(d);if(x<f*l||o.addScaledVector(d,-x).length()>l*1.6)continue;eben.set(i,off(i,V(0,0,0)).addScaledVector(d,f*l-x));fest1.set(i,idx.get(an))}}};
      kappe(bi(K.hals[0]),bi(K.kopf),H.src==='fox'?.2:H.src==='boar'?.45:.86,hz,H.src==='deer'?/^[nk]$/:null);
      if(K.wedel.length>1)kappe(bi(K.wedel[0]),bi(K.wedel[1]),-.1,K.becken,/^w$/);
      const je=new Map();for(const q of T){const c=q.map(i=>kl[i]),k=c[1]===c[2]?c[1]:c[0];if(!k)continue;let l=je.get(k);if(!l)je.set(k,l=[]);l.push(q)}
      const bau=(k,L,deckel)=>{const p=[],no=[],si=[],sw=[],ix=[],mp=new Map(),ro=[],dk=[];const pkt=(i,fest)=>{const key=fest?-1-i:i;if(mp.has(key))return mp.get(key);const j=p.length/3,x=rn.getX(i),y=rn.getY(i),z1=rn.getZ(i),l=Math.hypot(x,y,z1)||1,o1=eben.get(i)||off(i,V(0,0,0));p.push(o1.x,o1.y,o1.z);no.push(x/l,y/l,z1/l);const fb=fest1.get(i);F.forEach((f,c)=>{si.push(fb!=null?fb:SI['get'+f](i));sw.push(fb!=null?(c?0:1):SW['get'+f](i))});dk.push(fest?1:0);mp.set(key,j);return j};
        for(const q of L)ix.push(pkt(q[0]),pkt(q[1]),pkt(q[2]));
        for(const R1 of deckel){const w=new Map();let x=0,y=0,z1=0;const js=[];for(const e1 of R1){const j=pkt(e1[0],1),j2=pkt(e1[1],1);js.push([j,j2]);x+=p[j*3];y+=p[j*3+1];z1+=p[j*3+2];for(let c=0;c<4;c++)w.set(si[j*4+c],(w.get(si[j*4+c])||0)+sw[j*4+c])}const m=R1.length,c0=p.length/3;p.push(x/m,y/m,z1/m);no.push(0,1,0);dk.push(2);const t4=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),s4=t4.reduce((a,b)=>a+b[1],0);for(let c=0;c<4;c++){si.push(t4[c]?t4[c][0]:0);sw.push(t4[c]?t4[c][1]/s4:0)}for(const [j,j2] of js)ix.push(j2,j,c0);
          const e3=V(0,0,0);{const [j,j2]=js[0],[j3]=js[Math.floor(js.length/2)];const A2=V(p[j*3],p[j*3+1],p[j*3+2]),B2=V(p[js[Math.floor(js.length/3)][0]*3],p[js[Math.floor(js.length/3)][0]*3+1],p[js[Math.floor(js.length/3)][0]*3+2]),C2=V(p[j3*3],p[j3*3+1],p[j3*3+2]);e3.crossVectors(C2.sub(A2),B2.sub(A2)).normalize()}for(const [j,j2] of js)for(const q of [j,j2,c0]){no[q*3]=e3.x;no[q*3+1]=e3.y;no[q*3+2]=e3.z}}
        const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));G.setAttribute('deckel',new THREE.Float32BufferAttribute(dk,1));G.setIndex(ix);return G};
      for(const [k,L] of je)C.teile.push([k,bau(k,L,ringe.filter(R1=>{const c=new Map();for(const e1 of R1)c.set(kl[e1[0]],(c.get(kl[e1[0]])||0)+1);return [...c].sort((x,y)=>y[1]-x[1])[0][0]===k}))])}
    const filet=a.musParts.filter(m=>m.userData.cut==='filet');
    for(const m of [...filet,...a.anaParts])if(!STARR.test(m.userData.part||'')&&!INNEN.test(m.userData.part||''))mach(m);
    FC.set(key,C);for(const [b,[p,q]] of jetzt){b.position.copy(p);b.quaternion.copy(q)}}
  const um=m=>{const G=C[m.geometry.uuid];if(!G)return m;const s=new THREE.SkinnedMesh(G,m.userData.neu?AUFBRUCH._.stoff('knochen',true):m.material.clone());s.material.skinning=true;s.userData=Object.assign({},m.userData,{haltung:1});s.visible=false;s.frustumCulled=false;s.renderOrder=m.renderOrder;s.raycast=()=>{};s.layers.mask=m.layers.mask;s.position.copy(haut.position);s.quaternion.copy(haut.quaternion);s.scale.copy(haut.scale);haut.parent.add(s);s.bind(sk,haut.bindMatrix);if(m.parent)m.parent.remove(m);return s};
  HALTUNG.wach(a);const fl=a.musParts.filter(m=>m.userData.cut==='filet'||!C.teile.length);for(const m of a.musParts)if(!fl.includes(m)&&m.parent)m.parent.remove(m);
  const lo=[];for(const S of ['L','R'])for(const k of ['v','h'])lo.push(...H.B[k][S].slice(3));
  a.anaParts=a.anaParts.filter(m=>{if(lo.includes(m.parent)&&m.parent){m.parent.remove(m);return false}return true});   // untere Läufe sind abgetrennt
  schnittWerte(a);a.musParts=[...fl.map(um),...C.teile.map(([k,G])=>{const s=new THREE.SkinnedMesh(G,fleischMat(a,k));s.userData={cut:k,ana:1,mus:1,haltung:1,haut:1};s.visible=false;s.frustumCulled=false;s.raycast=()=>{};s.castShadow=true;s.layers.set(5);s.position.copy(haut.position);s.quaternion.copy(haut.quaternion);s.scale.copy(haut.scale);haut.parent.add(s);s.bind(sk,haut.bindMatrix);return s})];a.anaParts=a.anaParts.map(um);a._haltNeu=true;return a._fleisch={mus:a.musParts,knochen:a.anaParts}}
// Fleischfarbe: dunkles Wildbret mit Fasern, Häuten und etwas Feist; offener Bauch wie beim aufgebrochenen Stück
const TON={traeger:0x7c2a22,ruecken:0x82261f,blattL:0x7a2620,blattR:0x7a2620,rippen:0x8a3a30,bauch:0x9a5548,haxen:0x74261f,filet:0x7a1f1b};
function fleischMat(a,k,dunkel){const m=new THREE.MeshStandardMaterial({color:TON[k]||0x7d231c,roughness:.72,metalness:0,side:THREE.DoubleSide});m.skinning=true;if(dunkel)m.color.lerp(new THREE.Color(0x2a0506),dunkel);const U=a._schnitt;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uAuf:{value:1}});sh.vertexShader='attribute float deckel;varying float vDk;\n'+SV(sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvDk=deckel;');
    sh.fragmentShader=`varying float vDk;float fh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
      float fn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+SF(sh.fragmentShader,`
      {vec3 p=vec3(vSch.x*1.,vSch.y*1.,vSch.z);float gro=fn(p*vec3(9.,7.,7.)+3.),fas=fn(p*vec3(26.,150.,150.)+gro*3.),fei=fn(p*vec3(14.,18.,18.)+20.);
       diffuseColor.rgb*=.72+.5*fas*.6+.35*gro;
       float haut=smoothstep(.36,.95,fei+.14*fas)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.42,.35),haut);          // helle Häute und Feist
       if(vDk>.02){float r=vDk-1.;diffuseColor.rgb=mix(vec3(.34,.07,.06),vec3(.80,.72,.60),smoothstep(.72,.80,r))*(.8+.4*fas);if(vDk<.98)diffuseColor.rgb=vec3(.34,.07,.06);}}`)};
  m.customProgramCacheKey=()=>'fleisch';return m}
// wkLook setzt eigene, glatte Materialien. Danach einmal aufrufen: Fleischfarbe zurück, zerschossene Stellen (dunkler als normal) bleiben dunkel.
const FAUL=new THREE.Color(0x5a5040);   // Farbton für verdorbenes Wildbret wie in wkLook
function nachLook(a){for(const m of [...a.musParts||[],...a.anaParts||[]]){if(!m.isSkinnedMesh||!m.material)continue;
    if(m.userData.mus){const soll=ANA.cutColor(m.userData.cut),l=c=>c.r+c.g+c.b,c0=m.material.color,fa=soll.clone().lerp(FAUL,.6),faul=c0&&Math.hypot(c0.r-fa.r,c0.g-fa.g,c0.b-fa.b)<.02,d=c0&&!faul?Math.max(0,Math.min(1,1-l(m.material.color)/l(soll))):0;m.material=fleischMat(a,m.userData.cut,d>.06?Math.min(1,d*1.25):0);if(faul)m.material.color.lerp(FAUL,.75)}
    else if(!m.material.skinning){m.material.skinning=true;m.material.needsUpdate=true}}knochen(a);if(!HALTUNG.aktiv.has(a)){a._haltNeu=true;HALTUNG.ruhe(a)}}

// ---------- Aufgebrochen: Schnitt vom Becken bis zum Brustbein, Bauchdecke fällt ein ----------
// Nur im Material des einzelnen Stücks (Kopie), die Modelldatei bleibt. Maße im Rohraum des Hautnetzes, je Modell aus den Knochen bestimmt.
function schnittWerte(a){if(a._schnitt)return a._schnitt;const H=geruest(a),U=a._schnitt={uSA:{value:V(0,0,0)},uSB:{value:V(0,0,0)},uSQ:{value:V(1,0,0)},uSU:{value:V(0,-1,0)},uSW:{value:1}};
  const bi=n=>{const i=H.haut.skeleton.bones.indexOf(n);return V(0,0,0).setFromMatrixPosition(M4().copy(H.haut.skeleton.boneInverses[i]).invert()).applyMatrix4(M4().copy(H.haut.bindMatrix).invert())};   // Knochen im Rohraum des Netzes
  const K=H.B,be=bi(K.becken),br=bi(K.brust),hl=bi(K.h.L[1]),hr=bi(K.h.R[1]),vl=bi(K.v.L[2]),nk=bi(K.hals[0]);
  const quer=hl.clone().sub(hr).normalize(),lang=br.clone().sub(be);lang.addScaledVector(quer,-lang.dot(quer)).normalize();const unten=quer.clone().cross(lang);if(vl.clone().sub(br).dot(unten)<0)unten.negate();
  const mitte=be.clone().add(br).multiplyScalar(.5),P=H.haut.geometry.attributes.position,t=V(0,0,0),l0=be.dot(lang),L=nk.dot(lang)-l0,q0=mitte.dot(quer);
  const bei=f=>{let mx=-1e9;for(let i=0;i<P.count;i++){t.fromBufferAttribute(P,i);if(Math.abs((t.dot(lang)-l0)/L-f)<.05&&Math.abs(t.dot(quer)-q0)<L*.05)mx=Math.max(mx,t.dot(unten))}return mx},p=f=>lang.clone().multiplyScalar(l0+f*L).addScaledVector(quer,q0).addScaledVector(unten,bei(f));
  U.uSA.value.copy(p(.03));U.uSB.value.copy(p(.80));U.uSQ.value.copy(quer);U.uSU.value.copy(unten);U.uSW.value=L;return U}
// Eckpunkte: Bauch fällt ein, Schnittränder klaffen
const SV=q=>'uniform float uAuf,uSW;uniform vec3 uSA,uSB,uSQ,uSU;varying vec4 vSch;\n'+q.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 ab=uSB-uSA;float sl=length(ab);vec3 ad=ab/sl,d=position-uSA;float f=dot(d,ad)/sl,q=dot(d,uSQ)/uSW,h=dot(d,uSU)/uSW;vSch=vec4(f,q,h,0.);
   float zone=smoothstep(-.02,.25,f)*(1.-smoothstep(.55,.95,f))*smoothstep(-.42,-.02,h)*smoothstep(.36,.10,abs(q));transformed-=uSU*zone*uAuf*uSW*.065;
   float lippe=smoothstep(.10,.0,abs(q))*smoothstep(-.12,.0,h)*smoothstep(.0,.12,f)*(1.-smoothstep(.88,1.,f));transformed+=uSQ*sign(q)*lippe*uAuf*uSW*.022;}`);
// (Anker color_fragment, weil Reh- und Damwild map_fragment schon selbst ersetzen)
// Bildpunkte: Schnitt offen, innen Bauch- und Brusthöhle mit Rippen, außen heller Rand und wenig Schweiß
const SF=(q,mehr)=>'uniform float uAuf;varying vec4 vSch;\n'+q.replace('#include <color_fragment>',`
  float sf=vSch.x,sBr=.0;if(uAuf>.01&&sf>0.&&sf<1.&&vSch.z>-.16){sBr=(.012+.026*sin(sf*3.14159))*smoothstep(0.,.09,sf)*smoothstep(1.,.86,sf)+.0010*sin(sf*31.);if(abs(vSch.y)<sBr*uAuf)discard;}
  #include <color_fragment>
  `+(mehr||'')+`
  if(uAuf>.01){if(!gl_FrontFacing&&vSch.z<.03&&sf>-.2&&sf<1.2){float ri=smoothstep(.35,.9,sin(sf*46.+vSch.z*9.));vec3 hoehle=mix(vec3(.33,.085,.075),vec3(.62,.36,.31),ri*step(.42,sf)*.55);diffuseColor.rgb=mix(hoehle,vec3(.17,.03,.03),smoothstep(.0,-.32,vSch.z)*.7);}
   else if(gl_FrontFacing&&sf>0.&&sf<1.&&vSch.z>-.16){float k=abs(vSch.y)-sBr*uAuf;float rand=1.-smoothstep(.004,.010,k);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.66,.58),rand*.9);
     float schw=(1.-smoothstep(.008,.030+.012*sin(sf*37.),k))*(1.-rand)*smoothstep(.35,.95,sf);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.045,.035),schw*.55);}}`);
function schnitt(a,an){const H=geruest(a),m=H.haut.material;if(!m.userData.schnitt){if(!an)return;const U=m.userData.schnitt=Object.assign({uAuf:{value:0}},schnittWerte(a)),prev=m.onBeforeCompile,pk=m.customProgramCacheKey;m.side=THREE.DoubleSide;
    m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);Object.assign(sh.uniforms,U);sh.vertexShader=SV(sh.vertexShader);sh.fragmentShader=SF(sh.fragmentShader)};
    m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|schnitt';m.needsUpdate=true}
  m.userData.schnitt.uAuf.value=an?1:0}
// Knochen liegen unter dem Wildbret. Sichtbar werden sie erst, wenn ein Teilstück ausgelöst ist (wkLook versteckt es), sonst stünden Ecken heraus.
function knochen(a){if(a.haltZustand!=='ohne'||!a._fleisch||!a._fleisch.mus)return;const frei=a.musParts.some(m=>m.userData.haut&&!m.visible);
  for(const m of a.anaParts){const P=ANA.PART[m.userData.part];m.visible=!!(frei&&P&&P.g==='bone'&&m.userData.part!=='schaedel')}}
// Drei Zustände: 'decke' | 'auf' | 'ohne'
function zustand(a,z){const H=geruest(a);if(!H)return;if(z!=='decke'||H.haut.material.userData.schnitt)schnitt(a,z==='auf');const ohne=z==='ohne';if(ohne)fleisch(a);
  a.g.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(u.zone)return;if(u.mus){o.layers.enable(0);o.visible=ohne;if(ohne&&!u.fest&&!u.haut){u.fest=1;o.material=fleischMat(a,u.cut);o.material.skinning=!!o.isSkinnedMesh;o.renderOrder=0;o.castShadow=true}}
    else if(u.ana){o.layers.enable(0);o.visible=false}
    else{if(u.haltVis===undefined)u.haltVis=o.visible;o.visible=u.haltVis&&!ohne}});
  a.haltZustand=z;knochen(a);if(!HALTUNG.aktiv.has(a)){a._haltNeu=true;HALTUNG.ruhe(a)}}
Object.assign(HALTUNG,{zustand,fleisch,nachLook});
})();
