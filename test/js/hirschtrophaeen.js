'use strict';
// ===================== Hirsch-Trophäen: Scan-Geweih je Stufe, Wertung (Enden, CIC, Medaille), Präparieren, Trophäenwand =====================
// Geweih, Schädel und Brett: „Deer skull“ von Giebel (Sketchfab), Lizenz CC-BY-SA-4.0. Bearbeitet (Stufen Spießer bis Sechzehnender,
// vereinfachter Schädel) – die bearbeiteten Modelle stehen unter derselben Lizenz. Werkzeuge: werkzeuge/scan/stufen4.py, schaedel.py.
// Daten: models/trophaeen/hirsch_stufen.bin (TLG3, 7 Stufen), hirsch_geweih.jpg (Textur), hirsch_schaedel.bin (TLS1).
// Spielstand: präparierte Trophäen in SH.trophaeen (Ausrüstung → im Spielstand unter ausruestung.trophaeen).
const HT=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// Stufen in Datei-Reihenfolge; e = Enden je Stange (aus den Spitzen des Modells gezählt)
const ST=[{n:'Spießer',e:1},{n:'Sechser',e:3},{n:'Achter',e:4},{n:'Zehner',e:5},{n:'Zwölfer',e:6},{n:'Vierzehner',e:7},{n:'Sechzehnender',e:8}];
const NAME_E={2:'Spießer',4:'Gabler',6:'Sechser',8:'Achter',10:'Zehner',12:'Zwölfer',14:'Vierzehner',16:'Sechzehnender'};
// Fuß jeder Stange (aus werkzeuge/scan/rosen_tabelle.py): Mitte c, Normale n (vom Geweih weg), Schnitttiefe hc, Ringradius R, UV mit Geweihfarbe
const ROSE=[[[-1.493,1.782,-0.278,0.229,-0.939,0.258,0.262,1.887,0.25,0.103],[1.522,1.767,-0.31,-0.229,-0.939,0.256,0.262,2.024,0.242,0.099]],[[-1.593,2.402,-0.351,0.539,0.0,-0.843,0.884,1.971,0.438,0.666],[1.652,2.484,-0.399,-0.544,-0.009,-0.839,0.893,2.027,0.35,0.344]],[[-1.436,2.52,-0.564,0.629,-0.047,-0.776,0.986,2.282,0.392,0.345],[1.501,2.618,-0.634,-0.633,-0.055,-0.772,0.997,2.287,0.058,0.067]],[[-1.259,2.611,-0.747,0.691,-0.075,-0.719,1.086,2.69,0.397,0.35],[1.327,2.722,-0.837,-0.695,-0.083,-0.714,1.097,2.694,0.057,0.07]],[[-0.855,2.656,-1.065,0.716,-0.112,-0.689,1.541,2.961,0.055,0.066],[1.206,1.951,-1.053,-0.569,0.137,-0.811,0.663,2.464,0.939,0.083]],[[-0.772,2.673,-1.108,0.728,-0.112,-0.676,1.594,3.047,0.34,0.341],[1.11,1.93,-1.088,-0.583,0.137,-0.801,0.677,2.518,0.837,0.232]],[[-0.688,2.69,-1.149,0.74,-0.111,-0.664,1.647,3.136,0.054,0.065],[1.013,1.91,-1.121,-0.597,0.137,-0.79,0.696,2.65,0.378,0.568]]];
// Spießer: Rose nur angedeutet (kein Wulst), Fuß etwas tiefer in die Decke
const SINK=[-1.1,0,0,0,0,0,0];
const HELL=[1.22,1.13,1.07,1.03,1,.98,.96],TILT=.35,S0=1.1;
// Rosenstock-Enden des Brett-Schädels (Brett-Raum cm; Seite 0 = −x, 1 = +x wie GEW.bases): Mitte des abgesägten Rosenstock-Rands c und Achse n (Richtung, in die der Rosenstock wächst).
// Gemessen am Schädel-Netz (Rand-Kanten nahe der Rosenstöcke, Ebene eingepasst; Werkzeug werkzeuge/browsertests/trophaeen_schild/rosenrand.js). Rand-Radius ≈ 3,0 cm.
// Der Schädel liegt flach auf dem Brett, die Rosenstöcke zeigen darum zum Betrachter (leicht nach außen und nach unten): n ≈ (±0,22 | −0,19 | 0,96), links/rechts gespiegelt.
const ROSEN={c:[[-5.22,.05,-2.65],[4.65,.37,-1.94]],n:[[-.22,-.19,.96],[.22,-.19,.96]],R:3.0};

// Stufe nach Alter (jung/mittel/alt); Gewicht verschiebt zu stärker/schwächer
const ALTER_W={jung:[.34,.40,.20,.06,0,0,0],mittel:[0,.10,.30,.33,.20,.07,0],alt:[0,0,0,.10,.40,.32,.18]};
// Messwerte je Stufe (q = 1): Stange, Aug-, Mittelspross (cm), Rosenumfang, Stangenumfang unten/oben (cm), Gewicht (kg), Krone 0–10, Auslage 0–3, Farbe/Perlung/Spitzen
const MASS=[{L:30,aug:0,mit:0,rose:13,uU:9,oU:7.5,kg:.8,kr:0,au:0,sch:0},{L:64,aug:20,mit:21,rose:17,uU:11,oU:9.5,kg:2,kr:0,au:1,sch:1},
  {L:78,aug:24,mit:25,rose:19.5,uU:12.5,oU:10.5,kg:3.3,kr:0,au:1,sch:2},{L:88,aug:27,mit:28,rose:21.5,uU:13.5,oU:11.5,kg:4.6,kr:3,au:2,sch:3},
  {L:95,aug:30,mit:31,rose:24,uU:14.5,oU:12.5,kg:6.5,kr:5,au:2,sch:4},{L:103,aug:32,mit:33,rose:24.5,uU:15.5,oU:13.5,kg:8,kr:7,au:2,sch:5},
  {L:110,aug:34,mit:35,rose:27,uU:16.5,oU:14.5,kg:9.6,kr:8,au:3,sch:6}];
const MED={b:170,s:190,g:210,d:226},PREIS=800,AB_STUFE=2;   // Wertung ab Achter, darunter zu schwach
const MEDAL={none:{n:'keine Medaille',c:'#9a8f82',i:''},bronze:{n:'Bronze',c:'#c98a55',i:'🥉'},silber:{n:'Silber',c:'#c9cfd6',i:'🥈'},gold:{n:'Gold',c:'#e8c35a',i:'🥇'},diamant:{n:'Diamant',c:'#9fe6ff',i:'💎'}};
const WEIBLICH={ricke:1,alttier:1,bache:1,damtier:1,damschmaltier:1},JUNG={kitz:1,kalb:1,frischling:1,damkalb:1};
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),r1=v=>(Math.round(v*10)/10).toLocaleString('de-DE'),r2=v=>(Math.round(v*100)/100).toLocaleString('de-DE');

// ---------- Stufe und Merkmale eines Stücks ----------
function pickStage(age,kgFrac,rnd){const w=(ALTER_W[age]||ALTER_W.mittel).map((x,i)=>x*(x>0?Math.max(.2,1+1.2*((kgFrac==null?.5:kgFrac)-.5)*(i-3)/3):0));
  let s=w.reduce((a,b)=>a+b,0)*rnd();for(let i=0;i<w.length;i++){if(w[i]<=0)continue;if((s-=w[i])<=0)return i}return w.findIndex(x=>x>0)}
// Aus Stufe + Zufallszahl: ungerade (eine Stange eine Stufe schwächer), Länge/Stärke, Auslage
// Auslage (Weite der Stangen): eng 20 % · normal 42 % · weit 28 % · sehr weit 10 %; aw 0–1 gehört fest zum Stück (Seed). Ohne aw: alte Einträge (Auslage wie früher)
const AUSL=['eng','normal','weit','sehr weit'],AUSL_GRENZE=[.25,.55,.8];
function auslage(seed){const R=rng((seed^0x7f4a7c15)>>>0);R();const u=R(),v=R(),k=u<.2?0:u<.62?1:u<.9?2:3,lo=[0,.25,.55,.8][k],hi=[.25,.55,.8,1][k];return Math.round((lo+(hi-lo)*(.08+.84*v))*1000)/1000}
const auKlasse=aw=>aw<AUSL_GRENZE[0]?0:aw<AUSL_GRENZE[1]?1:aw<AUSL_GRENZE[2]?2:3;
function spec(st,seed,kgFrac,alt,aw){const S=spec0(st,seed,kgFrac,alt);if(aw!=null&&isFinite(aw))S.aw=aw;return S}
function spec0(st,seed,kgFrac,alt){const R=rng((seed^0x2c1b3c6d)>>>0);
  const odd=st>=2&&R()<.2,weak=R()<.5?0:1,b=odd?st-1:st;
  const q=clamp(.93+.14*(.6*(kgFrac==null?.5:kgFrac)+.4*R()),.93,1.07);
  // alter (zurückgesetzter) Hirsch: Zehner-Stufe, beide Stangen gleich, etwa ein Siebtel kürzer, nie ungerade
  if(alt){const k=R()*.04;return {a:3,sides:[3,3],lk:[.86+k,.86+k],sp:(R()-.5)*.12,q:.93,seed,kgFrac,alt:true}}
  return {a:st,sides:weak?[st,b]:[b,st],lk:[q*(1+(R()-.5)*.03),q*(1+(R()-.5)*.03)],sp:(R()-.5)*.12,q,seed,kgFrac};}
function nameOf(e,alt){const hi=Math.max(e[0],e[1]);return alt?'Alter Hirsch · '+NAME_E[hi*2]:e[0]===e[1]?NAME_E[e[0]*2]:'ungerader '+NAME_E[hi*2]}
// CIC-Wertung (an die CIC-Formel angelehnt, vereinfacht), Zeilen wie in TRO
function cic(S){const M=S.sides.map((st,i)=>{const m=MASS[st],k=S.lk[i];return {L:m.L*k,aug:m.aug*k,mit:m.mit*k,rose:m.rose*k,uU:m.uU*k,oU:m.oU*k,kg:m.kg*Math.pow(k,3),kr:m.kr,au:m.au,sch:m.sch}});
  const ø=f=>(M[0][f]+M[1][f])/2,e=S.sides.map(s=>ST[s].e),ends=e[0]+e[1],kg=(M[0].kg+M[1].kg)/2;
  const kr=clamp(Math.round(Math.min(M[0].kr,M[1].kr)+(S.q-1)*12),0,10),au=S.aw!=null?auKlasse(S.aw):clamp(Math.round(ø('au')+S.sp*8),0,3),sch=clamp(Math.round(Math.min(M[0].sch,M[1].sch)+(S.q-1)*10),0,6);
  const rows=[['Stangenlänge Ø',r1(ø('L'))+' cm','× 0,5',ø('L')*.5],['Augsprossen Ø',r1(ø('aug'))+' cm','× 0,25',ø('aug')*.25],['Mittelsprossen Ø',r1(ø('mit'))+' cm','× 0,25',ø('mit')*.25],
    ['Rosenumfang R + L',r1(M[0].rose)+' + '+r1(M[1].rose)+' cm','× 1',M[0].rose+M[1].rose],['Stangenumfang unten + oben Ø',r1(ø('uU'))+' + '+r1(ø('oU'))+' cm','× 1',ø('uU')+ø('oU')],
    ['Enden',e[0]+' + '+e[1],'× 1',ends],['Geweihgewicht',r2(kg)+' kg','× 2',kg*2],['Krone · Auslage',kr+' · '+au+(S.aw!=null?' ('+AUSL[au]+')':''),'0–10 · 0–3',kr+au],['Farbe · Perlung · Spitzen','','0–6',sch]];
  const pts=Math.round(rows.reduce((a,r)=>a+r[3],0)*100)/100;
  const medal=pts>=MED.d?'diamant':pts>=MED.g?'gold':pts>=MED.s?'silber':pts>=MED.b?'bronze':'none';
  return {rows,pts,medal,e,ends,kg,L:ø('L')}}
// Vollständige Trophäe aus Stufe + Zufall
function make(st,seed,kgFrac,alt,aw){const S=spec(st,seed,kgFrac,alt,aw),c=cic(S),wert=S.a>=AB_STUFE;
  return Object.assign({kk:'hirsch',st:S.a,seed,kgFrac,aw:S.aw==null?null:S.aw,S,alt:!!S.alt,name:nameOf(c.e,S.alt),wert,preis:PREIS},c,wert?{}:{pts:null,medal:'none'})}
// Wertung eines Stücks: {ok, why, tro}
function wertung(a){if(!a)return {ok:false,why:''};const kk=a.kk;
  if(WEIBLICH[kk])return {ok:false,why:'weibliches Stück – keine Wertung'};
  if(JUNG[kk])return {ok:false,why:'Jungtier – keine Wertung'};
  if(kk==='rehbock'&&a.rb){if(a.rb.keine)return {ok:false,why:'Spießer und Gabler werden nicht gewertet',tro:a.rb};return {ok:true,tro:a.rb}}
  if(kk==='hirsch'&&a.ht){if(!a.ht.wert)return {ok:false,why:'zu schwach für eine Wertung',tro:a.ht};return {ok:true,tro:a.ht}}
  if(kk==='damhirsch'){const T=damT(a);if(!T)return {ok:false,why:''};if(T.pts==null)return {ok:false,why:'Spießer werden nicht gewertet',tro:T};return {ok:true,tro:T}}
  return {ok:true}}
// Damhirsch: Schaufel-Trophäe aus damwild_spiel.js (CIC wie DTRO: Formel, Maße und Medaillen sind gleich)
function damT(a){return a&&a.dam&&a.dam.tier!=null&&typeof DAMSPIEL!=='undefined'?(a.damT||(a.damT=DAMSPIEL.trophae(a.dam.tier,a.dam.seed))):null}

// ---------- Laden ----------
let GEW=null,SCH=null,TEX=null,loadP=null;const MATS=[];
function load(){if(loadP)return loadP;
  const bin=f=>fetch('models/trophaeen/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.arrayBuffer()});
  loadP=Promise.all([bin('hirsch_stufen.bin'),bin('hirsch_schaedel.bin'),new Promise((res,rej)=>new THREE.TextureLoader().load('models/trophaeen/hirsch_geweih.jpg',res,undefined,()=>rej(new Error('hirsch_geweih.jpg'))))])
   .then(([b1,b2,tex])=>{tex.flipY=false;tex.anisotropy=4;tex.encoding=THREE.LinearEncoding;TEX=tex;GEW=parseStufen(b1);SCH=parseSchaedel(b2);HT.ready=true;
     for(const f of HT.onReady.splice(0))try{f()}catch(e){console.warn('Trophäen:',e)}return true})
   .catch(e=>{console.warn('Hirsch-Trophäen nicht geladen:',e&&e.message);HT.err=e&&e.message;return false});
  return loadP}
function parseStufen(buf){const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true),nS=dv.getUint32(12,true);let o=16;
  const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const ix=new Uint16Array(buf.slice(o,o+nT*6));o+=nT*6;const side=new Uint8Array(buf.slice(o,o+nV));o+=nV;if(o%2)o++;
  const st=[];for(let k=0;k<nS;k++){const q=new Int16Array(buf,o,nV*3);o+=nV*6;const nn=new Int8Array(buf,o,nV*3);o+=nV*3;if(o%2)o++;
    // lebende Dreiecke dieser Stufe (Punkte weggefallener Teile liegen alle auf dem Rosenboden = 0,0,0) und Rosenboden-Maße je Seite
    const dead=new Uint8Array(nV);for(let i=0;i<nV;i++)if(q[i*3]===0&&q[i*3+1]===0&&q[i*3+2]===0)dead[i]=1;
    // Fuß glatt abschneiden (Reste des Schädels): alles unterhalb der Ebene hc über dem Rand fällt weg, dort sitzt die Rose
    const cut=new Uint8Array(nV);for(let i=0;i<nV;i++){if(dead[i])continue;const F=ROSE[k][side[i]];const h=-((q[i*3]/300-F[0])*F[3]+(q[i*3+1]/300-F[1])*F[4]+(q[i*3+2]/300-F[2])*F[5]);if(h<F[6])cut[i]=1}
    const tri=[[],[]];for(let t=0;t<nT;t++){const a=ix[t*3],b=ix[t*3+1],c=ix[t*3+2];if(dead[a]||dead[b]||dead[c]||cut[a]||cut[b]||cut[c])continue;tri[side[a]].push(a,b,c)}
    st.push({q,nn,tri:tri.map(t=>new Uint16Array(t)),loop:[0,1].map(s=>schleife(q,side,dead,cut,ROSE[k][s],s,nV))})}
  const fb=new Float32Array(buf.slice(o,o+24));
  const uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;
  return {nV,nT,uv,side,st,bases:[V3(fb[0],fb[1],fb[2]),V3(fb[3],fb[4],fb[5])]}}
// Querschnitt am Schnitt (je 36 Winkel der größte Abstand zur Achse), damit Rose und Rosenstock genau auf die Stange passen
function schleife(q,side,dead,cut,F,s,nV){const n=V3(F[3],F[4],F[5]),c=V3(F[0],F[1],F[2]),e1=Math.abs(n.x)<.9?V3(1,0,0):V3(0,1,0);e1.addScaledVector(n,-e1.dot(n)).normalize();const e2=n.clone().cross(e1);
  const NB=36,r=new Float32Array(NB),p=V3(0,0,0);
  for(let i=0;i<nV;i++){if(side[i]!==s||dead[i]||cut[i])continue;p.set(q[i*3]/300-c.x,q[i*3+1]/300-c.y,q[i*3+2]/300-c.z);const h=-p.dot(n);if(h<F[6]||h>F[6]+.55)continue;
    const x=p.dot(e1),y=p.dot(e2),d=Math.hypot(x,y);if(d>8)continue;const b=Math.floor((Math.atan2(y,x)/(Math.PI*2)+1)*NB)%NB;if(d>r[b])r[b]=d}
  for(let it=0;it<NB;it++)for(let b=0;b<NB;b++)if(!r[b]){let a=1;while(!r[(b-a+NB)%NB]&&a<NB)a++;let c2=1;while(!r[(b+c2)%NB]&&c2<NB)c2++;r[b]=(r[(b-a+NB)%NB]*c2+r[(b+c2)%NB]*a)/(a+c2)||F[7]}
  for(let it=0;it<2;it++){const o=r.slice();for(let b=0;b<NB;b++)r[b]=(o[(b+NB-1)%NB]+2*o[b]+o[(b+1)%NB])/4}
  return {c:c.clone().addScaledVector(n,-F[6]),n,e1,e2,r}}
// Lose Splitter des Scans (kleine, nicht verbundene Netzstücke neben dem Schädel) weglassen.
// Wichtig: Punkte mit gleicher Lage (Nähte der Textur: der Scan speichert dieselbe Ecke mehrfach) gelten als ein Punkt – sonst zerfällt das Netz in rund 450 „Stücke“
// und die kleinen davon (rund 11 % der Dreiecke, v. a. am roten Brett) würden als Splitter weggelassen: das waren die Löcher im Trophäenbrett.
function ohneSplitter(ix,nV,q){const lage=new Map(),rep=new Int32Array(nV);for(let i=0;i<nV;i++){const k=q[i*3]+','+q[i*3+1]+','+q[i*3+2],r=lage.get(k);if(r==null){lage.set(k,i);rep[i]=i}else rep[i]=r}
  const par=new Int32Array(nV).map((_,i)=>i),f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(let t=0;t<ix.length;t+=3){const a=f(rep[ix[t]]),b=f(rep[ix[t+1]]),c=f(rep[ix[t+2]]);par[b]=a;par[f(c)]=a}
  const cnt=new Map();for(let t=0;t<ix.length;t+=3){const r=f(rep[ix[t]]);cnt.set(r,(cnt.get(r)||0)+1)}
  const mx=Math.max(...cnt.values()),out=[];for(let t=0;t<ix.length;t+=3)if(cnt.get(f(rep[ix[t]]))>=mx*.05)out.push(ix[t],ix[t+1],ix[t+2]);return new Uint16Array(out)}
function parseSchaedel(buf){const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true);let o=12;
  const q=new Int16Array(buf,o,nV*3);o+=nV*6;const nn=new Int8Array(buf,o,nV*3);o+=nV*3;if(o%2)o++;const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;let ix=new Uint16Array(buf.slice(o,o+nT*6));ix=ohneSplitter(ix,nV,q);
  const pos=new Float32Array(nV*3),nor=new Float32Array(nV*3),uv=new Float32Array(nV*2);for(let i=0;i<nV*3;i++){pos[i]=q[i]/300;nor[i]=nn[i]/127}for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;
  // nur benutzte Punkte behalten (Rahmen des Schädels = wirklicher Umriss)
  const map=new Int32Array(nV).fill(-1);let m=0;for(let i=0;i<ix.length;i++)if(map[ix[i]]<0)map[ix[i]]=m++;
  const P2=new Float32Array(m*3),N2=new Float32Array(m*3),U2=new Float32Array(m*2);for(let i=0;i<nV;i++){const j=map[i];if(j<0)continue;P2.set(pos.subarray(i*3,i*3+3),j*3);N2.set(nor.subarray(i*3,i*3+3),j*3);U2.set(uv.subarray(i*2,i*2+2),j*2)}
  const ix2=new Uint16Array(ix.length);for(let i=0;i<ix.length;i++)ix2[i]=map[ix[i]];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P2,3));g.setAttribute('normal',new THREE.BufferAttribute(N2,3));g.setAttribute('uv',new THREE.BufferAttribute(U2,2));g.setIndex(new THREE.BufferAttribute(ix2,1));g.computeVertexNormals();return g}
function mat(k){if(!MATS[k]){const m=new THREE.MeshStandardMaterial({map:TEX,roughness:.6,metalness:0,side:THREE.DoubleSide});m.color.setScalar(HELL[k]);MATS[k]=m}return MATS[k]}

// ---------- Geometrie: zwei Stangen (je eigene Stufe), Länge/Stärke und Auslage je Stück, Rosenböden auf off[0]/off[1] ----------
function geo(S,off){const n=GEW.nV,pos=new Float32Array(n*3),nor=new Float32Array(n*3),R=[0,1].map(s=>new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationZ((s?-1:1)*S.sp)));
  const p=V3(0,0,0),nv=V3(0,0,0);
  for(let i=0;i<n;i++){const s=GEW.side[i],D=GEW.st[S.sides[s]],k=S.lk[s],O=off[s];
    p.set(D.q[i*3]/300,D.q[i*3+1]/300,D.q[i*3+2]/300).applyMatrix3(R[s]).multiplyScalar(k);pos[i*3]=p.x+O.x;pos[i*3+1]=p.y+O.y;pos[i*3+2]=p.z+O.z;
    nv.set(D.nn[i*3]/127,D.nn[i*3+1]/127,D.nn[i*3+2]/127).applyMatrix3(R[s]);nor[i*3]=nv.x;nor[i*3+1]=nv.y;nor[i*3+2]=nv.z}
  const t0=GEW.st[S.sides[0]].tri[0],t1=GEW.st[S.sides[1]].tri[1],ix=new Uint16Array(t0.length+t1.length);ix.set(t0);ix.set(t1,t0.length);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(GEW.uv,2));g.setIndex(new THREE.BufferAttribute(ix,1));
  g.computeBoundingSphere();return g}
// leichte Fassung (Entfernung): Punkte im Gitter zusammenfassen (Größe in cm). Die Zuordnung Punkt → Zelle wird je Stufen-Paar
// einmal berechnet und wiederverwendet; je Stück werden nur noch die Mittelwerte gebildet (schnell, kein Ruckeln beim Wechsel).
const LCACHE=new Map();
function light(g,cell,key){const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array,I=g.index.array;let C=key&&LCACHE.get(key);
  if(!C){const map=new Map(),rem=new Int32Array(P.length/3).fill(-1);let m=0;
    for(let t=0;t<I.length;t++){const i=I[t];if(rem[i]>=0)continue;const k=Math.floor(P[i*3]/cell)+','+Math.floor(P[i*3+1]/cell)+','+Math.floor(P[i*3+2]/cell);let c=map.get(k);if(c==null){c=m++;map.set(k,c)}rem[i]=c}
    const out=[],seen=new Set();for(let t=0;t<I.length;t+=3){const a=rem[I[t]],b=rem[I[t+1]],c=rem[I[t+2]];if(a===b||b===c||a===c)continue;const k=a<b?(b<c?a+','+b+','+c:(a<c?a+','+c+','+b:c+','+a+','+b)):(a<c?b+','+a+','+c:(b<c?b+','+c+','+a:c+','+b+','+a));if(seen.has(k))continue;seen.add(k);out.push(a,b,c)}
    const cnt=new Float32Array(m);for(let i=0;i<rem.length;i++)if(rem[i]>=0)cnt[rem[i]]++;
    C={rem,m,cnt,idx:m>65535?new Uint32Array(out):new Uint16Array(out)};if(key)LCACHE.set(key,C)}
  const {rem,m,cnt}=C,pos=new Float32Array(m*3),nor=new Float32Array(m*3),uv=new Float32Array(m*2);
  for(let i=0;i<rem.length;i++){const c=rem[i];if(c<0)continue;pos[c*3]+=P[i*3];pos[c*3+1]+=P[i*3+1];pos[c*3+2]+=P[i*3+2];nor[c*3]+=N[i*3];nor[c*3+1]+=N[i*3+1];nor[c*3+2]+=N[i*3+2];uv[c*2]+=U[i*2];uv[c*2+1]+=U[i*2+1]}
  for(let c=0;c<m;c++){const k=1/cnt[c];pos[c*3]*=k;pos[c*3+1]*=k;pos[c*3+2]*=k;uv[c*2]*=k;uv[c*2+1]*=k;const l=Math.hypot(nor[c*3],nor[c*3+1],nor[c*3+2])||1;nor[c*3]/=l;nor[c*3+1]/=l;nor[c*3+2]/=l}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(pos,3));h.setAttribute('normal',new THREE.BufferAttribute(nor,3));h.setAttribute('uv',new THREE.BufferAttribute(uv,2));h.setIndex(new THREE.BufferAttribute(C.idx,1));h.computeBoundingSphere();return h}
// Geweih-Mesh mit zwei Fassungen: nah = volle Auflösung, weit = leicht (Wechsel nach Entfernung, Fernglas/Zielfernrohr zählt mit)
function lodMesh(S,off,full){const g=geo(S,off),m=new THREE.Mesh(g,mat(S.a));m.frustumCulled=false;m.raycast=()=>{};m.castShadow=true;
  if(full)return m;let lg=null;
  m.onBeforeRender=(r,sc,camr)=>{const wp=m.getWorldPosition(_w),d=wp.distanceTo(camr.getWorldPosition(_c))*(camr.isPerspectiveCamera?camr.fov/60:1);
    const want=d<HT.NAH?g:(lg||(lg=light(g,HT.ZELLE,S.sides.join(','))));if(m.geometry!==want)m.geometry=want};
  return m}
const _w=V3(0,0,0),_c=V3(0,0,0);

// ---------- Am Kopf des Hirschmodells (Rosen auf den Rosenstöcken, Rosenstock mit Decke bis in den Schädel) ----------
let PED=null;
function pedicles(root,head){if(PED)return PED;root.updateMatrixWorld(true);let sk=null;root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});if(!sk)return null;
  const inv=new THREE.Matrix4().copy(head.matrixWorld).invert(),p=V3(0,0,0),pa=sk.geometry.attributes.position,uvA=sk.geometry.attributes.uv,top=[1e9,1e9],ti=[-1,-1];
  for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i);sk.boneTransform(i,p);p.applyMatrix4(sk.matrixWorld).applyMatrix4(inv);
    for(let k=0;k<2;k++){const sx=k?1:-1;if(Math.abs(p.x-sx*4.2)<1.6&&p.y>5&&p.y<13&&p.z<top[k]){top[k]=p.z;ti[k]=i}}}
  // Kopf-Raum → Trophäen-Raum: x = X, y = −Z, z = Y; Rosenboden 0,8 über der Haut
  let P=[0,1].map(k=>({p:V3((k?1:-1)*4.2,-top[k]+HT.HOCH,9),uv:uvA&&ti[k]>=0?[uvA.getX(ti[k]),uvA.getY(ti[k])]:null}));if(P[0].p.x>0)P.reverse();
  PED={p:P.map(o=>o.p.multiplyScalar(S0)),uv:P.map(o=>o.uv),map:sk.material.map||null};return PED}
// Fuß einer Stange im Anzeige-Raum (relativ zum Rosenboden, mit Länge/Auslage des Stücks): Rose (geperlter Ring, Geweihfarbe)
// und Rosenstock (Kegel nach unten in den Kopf; mit Decke = Fellfarbe am Kopf, auf dem Brett = Knochen)
// Röhre entlang einer Schleife: ring(i) liefert Mitte, Richtung nach außen; Querschnitt mit Radius tube(i,j)
function loft(L,rows,uv0,span){const NB=L.r.length,NR=rows.length,pos=[],idx=[],uv=[];span=span||[.005,.005];
  for(let j=0;j<NR;j++)for(let i=0;i<=NB;i++){const a=(i%NB)/NB*Math.PI*2,d=L.e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(L.e2,Math.sin(a)),P=rows[j](i%NB,d);pos.push(P.x,P.y,P.z);uv.push(uv0[0]+Math.abs(i/NB-.5)*span[0],uv0[1]+j/(NR-1)*span[1])}
  for(let j=0;j<NR-1;j++)for(let i=0;i<NB;i++){const a=j*(NB+1)+i,b=a+NB+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
// Fuß einer Stange im Anzeige-Raum (relativ zum Rosenboden, mit Länge/Auslage des Stücks): Rose (geperlter Wulst genau auf dem Querschnitt,
// Geweihfarbe) und Rosenstock (nach unten in den Kopf; mit Decke = Fellfarbe am Kopf, auf dem Brett = Knochen)
function fuss(S,s,art,uvFuss,matFuss){const F=ROSE[S.sides[s]][s],L=GEW.st[S.sides[s]].loop[s],g=new THREE.Group(),n=L.n,R=F[7],rnd=rng((S.seed^(s*7919+S.sides[s]*131))>>>0);
  g.matrixAutoUpdate=false;g.matrix.makeRotationZ((s?-1:1)*S.sp).scale(V3(S.lk[s],S.lk[s],S.lk[s]));
  // Rose: Wulst, 8 Querschnitt-Stufen, Perlen als zufällige Beulen
  const NB=L.r.length,t0=Math.max(.38,R*.2),pe=[];for(let i=0;i<NB;i++)pe.push(.75+rnd()*.5+(rnd()<.3?.35:0));
  const rows=[];for(let j=0;j<=8;j++){const v=j/8*Math.PI*2;rows.push((i,d)=>{const t=t0*pe[i]*(Math.sin(v)>0?1:.7);return L.c.clone().addScaledVector(d,L.r[i]*.96+Math.cos(v)*t).addScaledVector(n,-Math.sin(v)*t*.9+t*.15)})}
  if(S.sides[s]>0){const ring=new THREE.Mesh(loft(L,rows,[F[8],F[9]]),mat(S.a));ring.raycast=()=>{};ring.castShadow=true;g.add(ring)}
  // Rosenstock: oben knapp in der Stange, unten breiter in den Kopf
  const len=art==='kopf'?3.6:4.4,flare=art==='kopf'?1.12:1.14,st=[[-.5,.9],[.6,.94],[len*.45,1.06],[len,flare]].map(([z,k])=>(i,d)=>L.c.clone().addScaledVector(d,L.r[i]*k).addScaledVector(n,z));
  const sm=new THREE.Mesh(loft(L,st,uvFuss||[.5,.5],art==='kopf'?[.008,.006]:[.01,.01]),matFuss);sm.raycast=()=>{};sm.castShadow=true;g.add(sm);
  return g}
// Geweih an einen Kopfknochen hängen; liefert die Gruppe (für Entfernen/Tausch)
function onHead(root,head,S,opt){opt=opt||{};const ped=pedicles(root,head);if(!ped)return null;
  const w=new THREE.Group();w.name='htGeweih';w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/S0);
  const off=ped.p.map((p,s)=>p.clone().add(V3(0,SINK[S.sides[s]],0)).applyAxisAngle(V3(1,0,0),Math.PI/2-TILT));const m=lodMesh(S,off,opt.full);m.rotation.x=-Math.PI/2+TILT;w.add(m);
  if(!opt.ohneStock){const fm=new THREE.MeshStandardMaterial({map:ped.map,roughness:1,metalness:0});fm.color.setRGB(...(opt.tint||[1,1,1]).map(x=>x*HT.FELL));
    for(let s=0;s<2;s++){const f=fuss(S,s,'kopf',ped.uv[s],fm);f.matrix.premultiply(new THREE.Matrix4().makeTranslation(off[s].x,off[s].y,off[s].z));m.add(f)}}
  head.add(w);return w}
// UV einer Knochenstelle des Schädels nahe am Rosenboden (für den Rosenstock auf dem Brett)
function knochenUV(b){const P=SCH.attributes.position,U=SCH.attributes.uv;let best=1e9,j=0;for(let i=0;i<P.count;i++){const d=(P.getX(i)-b.x)**2+(P.getY(i)-b.y+2.5)**2+(P.getZ(i)-b.z)**2;if(d<best){best=d;j=i}}return [U.getX(j),U.getY(j)]}
// Genaue Ausdehnung einer Trophäe (alle Eckpunkte, im Raum der Gruppe g selbst, ohne g.matrix): {min, max} in cm
function masse(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),M=new THREE.Matrix4(),v=new THREE.Vector3(),mn=new THREE.Vector3(1e9,1e9,1e9),mx=new THREE.Vector3(-1e9,-1e9,-1e9);
  g.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position||!m.visible)return;M.multiplyMatrices(inv,m.matrixWorld);const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);mn.min(v);mx.max(v)}});return {min:mn,max:mx}}
// Trophäe flach an eine Wand hängen (Wand = Ebene z = wz, Blick nach +z): Maßstab k, Mitte der Trophäe (x, y); die Rückseite des Schilds liegt genau auf der Wand.
// Rückgabe: Abstand des hintersten Punkts des ganzen Stücks (Schild, Schädel, Geweih) vor der Wand – darf nicht unter 0 liegen (sonst steckt etwas in der Wand).
function wandFit(g,k,x,y,wz){g.scale.setScalar(k);g.position.set(x,y,wz);g.updateMatrixWorld(true);const b=masse(g);return b.min.z*k}
// Trophäe in einen Platz an der Wand einpassen (Breite/Höhe des Platzes in m): nur der Maßstab des GANZEN Stücks ändert sich (nie das Geweih), höchstens kmax und höchstens tiefMax m in den Raum
function haengen(g,x,yc,platzB,platzH,wz,kmax,tiefMax){g.scale.setScalar(1);g.position.set(0,0,0);const b=masse(g),
  k=Math.min(kmax||.0085,platzB/(b.max.x-b.min.x),platzH/(b.max.y-b.min.y),tiefMax?tiefMax/Math.max(.01,b.max.z):1e9),cx=(b.min.x+b.max.x)/2,cy=(b.min.y+b.max.y)/2;
  return {k,tief:wandFit(g,k,x-cx*k,yc-cy*k,wz)}}
// ---------- Präparierte Trophäe: Schädel auf Eichenschild + Geweih (Anzeige-Raum cm, Wand = Ebene z = 0) ----------
// Gebaut in js/trophaeenbrett.js (TBR): das Geweih ist dasselbe Netz wie am lebenden Stück und wird nie gebogen; der Schädel liegt flach auf dem Schild, nur das Geweih steht im Winkel zur Wand (?neigung=).
function trophyGroup(T){
  if(typeof TBR!=='undefined'){try{const g=TBR.bau(T);if(g)return g}catch(e){console.warn('Trophäe:',e)}}
  // Notlösung (Scan-Geweih nicht geladen): altes Geweih aus HT.geo flach auf dem Brett-Schädel, ungebogen
  const g=new THREE.Group(),S=T.S||spec(T.st,T.seed,T.kgFrac,T.alt,T.aw);
  const sm=new THREE.MeshStandardMaterial({map:TEX,roughness:.75,metalness:0,side:THREE.DoubleSide});const sk=new THREE.Mesh(SCH,sm);sk.raycast=()=>{};g.add(sk);
  const m=new THREE.Mesh(geo(S,GEW.bases),mat(S.a));m.raycast=()=>{};m.frustumCulled=false;g.add(m);
  for(let s=0;s<2;s++){const F=ROSE[S.sides[s]][s],f=fuss(S,s,'brett',[F[8],F[9]],mat(S.a));f.matrix.premultiply(new THREE.Matrix4().makeTranslation(GEW.bases[s].x,GEW.bases[s].y,GEW.bases[s].z));m.add(f)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});return g}
return {ready:false,onReady:[],ROSEN,HOCH:-2.3,FELL:.55,NAH:22,ZELLE:1.4,ST,MASS,MED,MEDAL,PREIS,AB_STUFE,load,pickStage,spec,auslage,AUSL,cic,make,nameOf,wertung,damT,geo,light,onHead,trophyGroup,pedicles,rng,
  wandFit,haengen,masse,geteilt(g){return g===SCH||(typeof TBR!=='undefined'&&g===TBR.schaedel())},get GEW(){return GEW},get SCH(){return SCH},get TEX(){return TEX},resetPed(){PED=null}};
})();

// ===================== Einbau ins Spiel (nur wenn die Spiel-Dateien geladen sind) =====================
if(typeof makeGLBAnimal==='function'&&typeof document!=='undefined'){
HT.load();
const HT_TINT=(typeof GLB_VAR!=='undefined'&&GLB_VAR.hirsch&&GLB_VAR.hirsch.tint)||[1.22,.86,.66];
const htEsc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const htNum=v=>v==null?'–':(Math.round(v*100)/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
// ---------- Rothirsch: Stufe würfeln und Scan-Geweih aufsetzen (statt des Geweihs aus dem Tiermodell) ----------
function htAttach(a){if(!a||a.removed||a.htW||a.rwsR||!a.glb||!a.glb.head||!a.ht)return;
  a.glb.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.userData.htEigen==null)o.visible=false});
  // Scan-Geweih (RWS); fehlt es (nicht geladen), das bisherige Geweih
  if(typeof RWS!=='undefined'&&RWS.ready){try{a.rwsR=RWS.anbringen(a,a.ht);if(a.rwsR){GWW.melde(a,()=>RWS.entfernen(a.rwsR));a.rwsR.w.traverse(o=>{o.userData.htEigen=1});if(typeof GWF!=='undefined')GWF.anwenden(a,null,true);return}}catch(e){console.warn('Scan-Geweih:',e)}}
  try{a.htW=HT.onHead(a.glb.root,a.glb.head,a.ht.S,{tint:HT_TINT})}catch(e){console.warn('Geweih:',e)}}
// Geweih erst ansetzen, wenn Hirsch-Geweih-Daten und Scan-Dateien da sind (Scan ist nur eine Verbesserung: scheitert das Laden, bleibt das alte Geweih)
let RWSdone=false;const rwsOk=()=>typeof RWS==='undefined'||RWSdone;const ATT=[];
function htBereit(a,sofort){if(HT.ready&&rwsOk()){if(sofort)htAttach(a);else GWW.job(()=>htAttach(a))}else ATT.push([a,sofort])}
function htFlush(){if(HT.ready&&rwsOk())while(ATT.length){const [a,sf]=ATT.shift();htBereit(a,sf)}}
HT.onReady.push(htFlush);HT.rwsFertig=()=>{RWSdone=true;htFlush()};
HT.bereit=htBereit;
{const _mk=makeGLBAnimal;makeGLBAnimal=function(kk){const a=_mk.apply(this,arguments);
  if(kk==='hirsch'&&a&&a.glb&&a.glb.src==='deer'){const n=HT.next,K=a.k.kg,kf=Math.max(0,Math.min(1,(a.kg-K[0])/(K[1]-K[0])));
    const st=n?n.st:HT.pickStage(a.age,kf,Math.random),seed=n?n.seed:(Math.random()*4294967295)>>>0,alt=n?!!n.alt:(a.age==='alt'&&st>=3&&Math.random()<.3);a.ht=HT.make(st,seed,n&&n.kg!=null?n.kg:kf,alt,n?n.aw:HT.auslage(seed));
    // Geweih aus dem Tiermodell gleich ausblenden, Scan-Geweih sobald geladen
    a.glb.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.visible=false});
    htBereit(a,!!HT.sofort)}
  return a}}
// Wildkammer: Stück behält sein Geweih (Stufe + Zufall im Eintrag)
if(typeof wkMakeItem==='function'){const _wi=wkMakeItem;wkMakeItem=function(a){const it=_wi.apply(this,arguments);if(it&&a&&a.ht)it.ht={st:a.ht.st,seed:a.ht.seed,kg:a.ht.kgFrac,alt:a.ht.alt?1:0,aw:a.ht.aw};if(it&&a&&a.rb)it.rb={seed:a.rb.seed,jahre:a.rb.jahre,staerke:a.rb.staerke};return it}}
if(typeof wkModel==='function'){const _wm=wkModel;wkModel=function(it){HT.next=it&&it.ht||null;HT.sofort=true;if(typeof RSC!=='undefined')RSC.next=it&&it.rb||null;try{return _wm.apply(this,arguments)}finally{HT.next=null;HT.sofort=false;if(typeof RSC!=='undefined')RSC.next=null}}}

// ---------- Wertung: weibliche Stücke, Jungtiere und zu schwache Hirsche ohne Wertung ----------
{const _tr=trophy;trophy=function(a){const w=HT.wertung(a);
  if(!w.ok)return {name:(w.tro?w.tro.name+' · ':'')+'keine Wertung',col:'#9a8f82',keine:w.why,ht:w.tro||null};
  if(w.tro){const T=w.tro,M=HT.MEDAL[T.medal];return {name:T.name+' · '+htNum(T.pts)+' CIC'+(T.medal!=='none'?' · '+M.n:''),col:M.c,ht:T}}
  return _tr.apply(this,arguments)}}

// ---------- Präparieren (800 $): Eintrag in SH.trophaeen ----------
function htList(){if(typeof SH==='undefined'||!SH)shopLoad();if(!Array.isArray(SH.trophaeen))SH.trophaeen=[];return SH.trophaeen}
function htPrep(a){const T=a&&(a.ht||a.rb||(a.kk==='damhirsch'?HT.damT(a):null));if(!T||a.htPrep)return;if(a.kk==='damhirsch'&&T.pts==null)return;if(typeof SH==='undefined'||!SH)shopLoad();
  const preis=T.preis||T.price||HT.PREIS;if(SH.money<preis){msg('Zu wenig Geld: Präparieren kostet '+fmtD(preis),2.6);return}
  earn(-preis);const L=htList();
  const E=a.kk==='damhirsch'?{kk:'damhirsch',tier:T.tier,seed:T.seed,n:T.name,e:T.endsLR,p:T.pts,m:T.medal}:a.rb?{kk:'rehbock',st:T.stufe,seed:T.seed,jahre:T.jahre,staerke:T.staerke,n:T.name,e:[T.ends,0],en:T.ends,p:T.pts,m:T.medal}:{kk:'hirsch',st:T.st,seed:T.seed,kg:T.kgFrac,alt:T.alt?1:0,aw:T.aw,n:T.name,e:T.e,p:T.pts,m:T.medal};
  const mk=typeof MARKE!=='undefined'?MARKE.name(a):'';   // Name der Marke (marken.js), nur wenn das Stück markiert war
  L.push(Object.assign({id:'t'+Date.now().toString(36)},E,{alter:a.ageLabel,gew:a.kg,tag:typeof SAVE!=='undefined'?SAVE.tag:1,t:Date.now()},mk?{mk}:{}));
  a.htPrep=true;shopSave();if(typeof saveSoon==='function')saveSoon('Trophäe präpariert');htWall();
  msg('Trophäe wird präpariert – du findest sie in der Lodge unter „Trophäen ansehen“',3.2);if(typeof revOpen!=='undefined'&&revOpen)htBox()}
// ---------- Auswertung: Kasten „Trophäe“ links ----------
let htCur=null;
function htBox(){const lp=$('revLP');if(!lp)return;let box=$('htBox');const r=typeof RL==='function'?RL()[revI]:null,a=r&&r.animal;
  if(!a||!(a.ht||a.rb||a.kk==='damhirsch'&&HT.damT(a)||HT.wertung(a).why)||a.state!=='down'){if(box)box.remove();return}
  if(!box){box=document.createElement('div');box.id='htBox';lp.insertBefore(box,$('revSum'))}
  htCur=a;const w=HT.wertung(a),T=a.ht||a.rb||(a.kk==='damhirsch'?HT.damT(a):null),dam=a.kk==='damhirsch';let h='<div class="htH">Trophäe'+(T?(a.rb?' · Gehörn':dam?' · Schaufeln':' · Geweih'):'')+'</div>';
  if(a.markeName)h+='<div class="htMk">«'+htEsc(a.markeName)+'»</div>';
  if(T){h+='<div class="htN"><b>'+htEsc(T.name)+'</b><span>'+(a.rb?T.ends:dam?T.endsLR[0]+' + '+T.endsLR[1]:T.e[0]+' + '+T.e[1])+' Enden</span></div>'}
  if(w.ok&&T){const M=HT.MEDAL[T.medal];h+='<div class="htP"><span><b>'+htNum(T.pts)+'</b> CIC-Punkte</span><span class="htM" style="color:'+M.c+';border-color:'+M.c+'">'+(M.i?M.i+' ':'')+M.n+'</span></div>'
    +'<details class="htD"><summary>Messwerte</summary><table>'+T.rows.map(r=>'<tr><td>'+htEsc(r[0])+'<br><small>'+htEsc(r[1])+'</small></td><td>'+htNum(r[3])+'</td></tr>').join('')+'</table></details>'}
  else h+='<div class="htK">Keine Wertung – '+htEsc(w.why.replace(/ – keine Wertung$/,''))+'</div>';
  if(T&&!(dam&&T.pts==null&&!w.ok)){if(a.htPrep)h+='<div class="htOk">✓ präpariert – in der Lodge unter „Trophäen ansehen“</div>';else h+='<button id="htPrepB" class="panel">Trophäe präparieren lassen · '+fmtD(T.preis||T.price||HT.PREIS)+'</button>'}
  box.innerHTML=h;const b=$('htPrepB');if(b)b.onclick=e=>{e.stopPropagation();htPrep(htCur)};
  // alte Zeile „Trophäe“ in der Tabelle weglassen (steht jetzt im Kasten)
  const tf=$('revFacts');if(tf)for(const tr of [...tf.querySelectorAll('tr')])if(tr.firstChild&&tr.firstChild.textContent==='Trophäe')tr.remove()}
if(typeof revPanels==='function'){const _rp=revPanels;revPanels=function(){const x=_rp.apply(this,arguments);try{htBox()}catch(e){console.warn('Trophäe:',e)}return x}}
{const st=document.createElement('style');st.textContent=
 '#htBox{margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,236,210,.18);font-size:15px}#htBox .htH{font-size:13px;opacity:.7;text-transform:uppercase;letter-spacing:.04em}'
+'#htBox .htN{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin:2px 0}#htBox .htN b{font-size:19px}#htBox .htN span{opacity:.85}'
+'#htBox .htP{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:4px 0}#htBox .htP b{font-size:21px;color:#b8e07a}'
+'#htBox .htM{border:1px solid;border-radius:8px;padding:1px 7px;font-weight:700;white-space:nowrap}#htBox .htK{opacity:.8;margin:4px 0}'
+'#htBox .htD summary{cursor:pointer;opacity:.8;font-size:14px;min-height:28px;line-height:28px}#htBox .htD table{width:100%;border-collapse:collapse;font-size:13px}#htBox .htD td{padding:2px 0;vertical-align:top}#htBox .htD td:last-child{text-align:right;color:#b8e07a;padding-left:6px}'
+'#htBox .htD small{opacity:.7}#htPrepB{display:block;width:100%;min-height:44px;margin-top:8px;padding:2px 4px;font:600 15px "Barlow Condensed",sans-serif;color:var(--ink);background:#5a3a1c;border-color:#e0a060}#htBox .htOk{margin-top:8px;color:#b8e07a}'
+'body.htOv>*:not(#game):not(#htOv):not(#rotate):not(#fade):not(script){visibility:hidden!important}#htOv{position:fixed;inset:0;z-index:60;display:none;touch-action:none}#htOv .htP2{position:absolute;top:max(10px,env(safe-area-inset-top));bottom:12px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px}'
+'#htL{left:max(10px,env(safe-area-inset-left));width:min(250px,23vw)}#htR{right:max(10px,env(safe-area-inset-right));width:min(300px,27vw);font-size:15px}'
+'#htL h3{margin:0 0 6px;font-size:20px}#htL button.it{display:block;width:100%;text-align:left;min-height:52px;margin:0 0 6px;padding:6px 8px;font:500 16px "Barlow Condensed",sans-serif;color:var(--ink);background:rgba(255,246,234,.06);border:1px solid rgba(255,236,210,.18);border-radius:9px}'
+'#htL button.it.on{background:#5a3a1c;border-color:#e0a060}#htL button.it small{display:block;opacity:.75}#htR table{width:100%;border-collapse:collapse;font-size:14px}#htR td{padding:2px 0;vertical-align:top}#htR td:last-child{text-align:right;color:#b8e07a;padding-left:6px}'
+'#htR .htT{font-size:22px;font-weight:700}#htR .htMk,#htBox .htMk{font-style:italic;font-weight:600;font-size:17px;opacity:.95}#htR .htM{display:inline-block;border:1px solid;border-radius:8px;padding:1px 8px;font-weight:700;margin:4px 0}#htR .big{font-size:20px}#htR .big b{color:#b8e07a}'
+'#htX{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);min-height:44px;padding:0 22px;font:600 17px "Barlow Condensed",sans-serif;color:var(--ink)}#htHint{position:absolute;left:50%;top:12px;transform:translateX(-50%);font-size:14px;opacity:.7;pointer-events:none;white-space:nowrap}';
 document.head.appendChild(st)}

// ---------- Lodge: Trophäenwand (ein Hirsch: der stärkste) ----------
const HTW={g:null,key:''};
const htScore=t=>t.kk==='rehbock'?(t.p!=null?t.p+80:0):(t.p||0);   // Rehbock-Punkte sind niedriger: +80 gleicht an die Hirsche an
function htSorted(){return htList().slice().sort((a,b)=>htScore(b)-htScore(a)||b.t-a.t)}
// Listeneintrag → fertiges Stück (Rothirsch: HT.make, Rehbock: RBS.bock); alte Einträge ohne alt/kk bleiben gültig
function htFull(T){if(T.kk==='damhirsch')return typeof DAMSPIEL!=='undefined'&&DAMSPIEL.trophae(T.tier,T.seed)||null;if(T.kk==='rehbock'&&typeof RBS!=='undefined')return Object.assign(RBS.bock(T.seed,T.jahre||3,T.staerke==null?-1:T.staerke),{kk:'rehbock'});return HT.make(T.st,T.seed,T.kg,!!T.alt,T.aw)}
const htEn=t=>t.kk==='rehbock'?(t.en||(t.e&&t.e[0])||0)+' Enden':t.e[0]+' + '+t.e[1]+' Enden';
// Wand: nur EIN Stück – der präparierte Rot- oder Damhirsch mit den meisten CIC-Punkten, mittig. Ohne Wertung (p fehlt) zählt ein Stück als letztes, Rehböcke hängen nicht; ohne Hirsch-Trophäe bleibt die Wand leer.
function htWandStueck(){let b=null;const p=t=>t.p==null?-1:t.p;for(const t of htList())if((t.kk==='hirsch'||t.kk==='damhirsch'||t.kk==null)&&(!b||p(t)>p(b)||(p(t)===p(b)&&t.t>b.t)))b=t;return b}
function htWall(){if(typeof LODGE==='undefined'||!LODGE.int||!HT.ready)return;const T=htWandStueck(),key=T?String(T.id):'',F=T&&htFull(T);if(T&&!F)return;if(key===HTW.key&&HTW.g)return;
  if(HTW.g){LODGE.int.remove(HTW.g);HTW.g.traverse(o=>{if(o.isMesh&&o.geometry&&!HT.geteilt(o.geometry))o.geometry.dispose()})}
  HTW.key=key;HTW.g=new THREE.Group();
  if(T){const g=HT.trophyGroup(F);HT.haengen(g,2.3,1.75,1.9,1.4,-3.04,.012,.55);HTW.g.add(g)}   // höchstens 55 cm in den Raum
  LODGE.int.add(HTW.g);
  // runde Platzhalter-Schilder der Wand: bleiben sichtbar, solange kein Hirsch hängt, sonst ausgeblendet
  LODGE.int.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'&&Math.abs(o.position.y-1.85)<.01&&Math.abs(o.position.z+3)<.01)o.visible=!T})}
if(typeof lodgeEnter==='function'){const _le=lodgeEnter;lodgeEnter=function(){const x=_le.apply(this,arguments);try{htWall()}catch(e){console.warn(e)}return x}}
HT.onReady.push(()=>{try{htWall()}catch(e){}});

// ---------- Trophäenwand antippen: alle Trophäen ansehen (3D, drehbar) ----------
const HV={L:null,back:null,open:false,sc:null,cam:null,g:null,i:0,yaw:0,pitch:.08,dist:2.7,auto:true,was:false};
function htOvEl(){let ov=$('htOv');if(ov)return ov;ov=document.createElement('div');ov.id='htOv';
  ov.innerHTML='<div id="htDrag" style="position:absolute;inset:0"></div><div id="htL" class="panel htP2"></div><div id="htR" class="panel htP2"></div><div id="htHint">Wischen zum Drehen · zwei Finger zum Zoomen</div><button id="htX" class="panel">Zurück in die Lodge</button>';
  document.body.appendChild(ov);$('htX').onclick=htClose;
  const pts=new Map(),d=$('htDrag');
  d.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});HV.auto=false;try{d.setPointerCapture(e.pointerId)}catch(_){}});
  d.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
    if(pts.size===1){HV.yaw-=(e.clientX-p.x)*.008;HV.pitch=Math.max(-.5,Math.min(.9,HV.pitch+(e.clientY-p.y)*.005))}
    else{const o=[...pts.values()],d0=Math.hypot(o[0].x-o[1].x,o[0].y-o[1].y);p.x=e.clientX;p.y=e.clientY;const o2=[...pts.values()],d1=Math.hypot(o2[0].x-o2[1].x,o2[0].y-o2[1].y);if(d0>0)HV.dist=Math.max(.6,Math.min(4,HV.dist*d0/d1));return}
    p.x=e.clientX;p.y=e.clientY});
  const up=e=>pts.delete(e.pointerId);d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
  d.addEventListener('wheel',e=>{HV.dist=Math.max(.6,Math.min(4,HV.dist*(1+e.deltaY*.001)));e.preventDefault()},{passive:false});
  return ov}
function htShow(i){const L=HV.L||htSorted();if(!L.length)return;HV.i=Math.max(0,Math.min(L.length-1,i));const T=L[HV.i],F=htFull(T);if(!F){msg('Schaufeln werden noch geladen – gleich nochmal',2.4);return}
  if(HV.g){HV.sc.remove(HV.g);HV.g.traverse(o=>{if(o.isMesh&&!HT.geteilt(o.geometry))o.geometry.dispose()})}
  HV.g=HT.trophyGroup(F);HV.g.scale.setScalar(1);HV.g.position.set(0,0,0);
  {const m=HT.masse(HV.g),k=1.05/Math.max(m.max.y-m.min.y,m.max.x-m.min.x,(m.max.z-m.min.z)*1.1),c=new THREE.Vector3().addVectors(m.min,m.max).multiplyScalar(.5);   // nur der Maßstab des ganzen Stücks, nie das Geweih
    HV.g.scale.setScalar(k);HV.g.position.set(-c.x*k,.06-c.y*k,-c.z*k)}HV.sc.add(HV.g);
  $('htL').innerHTML='<h3>Trophäen ('+L.length+')</h3>'+L.map((t,k)=>{const M=HT.MEDAL[t.m||'none'];return '<button class="it'+(k===HV.i?' on':'')+'" data-i="'+k+'">'+htEsc(t.n)+' · '+htEn(t)+(t.mk?' · «'+htEsc(t.mk)+'»':'')+
    '<small>'+(t.p!=null?htNum(t.p)+' CIC'+(M.i?' · '+M.i+' '+M.n:''):'keine Wertung')+' · Tag '+t.tag+'</small></button>'}).join('');
  $('htL').querySelectorAll('button.it').forEach(b=>b.onclick=()=>htShow(+b.dataset.i));
  const M=HT.MEDAL[F.medal];let h='<div class="htT">'+htEsc(F.name)+'</div>'+(T.mk?'<div class="htMk">«'+htEsc(T.mk)+'»</div>':'')+'<div>'+(T.kk==='rehbock'?'Rehbock':T.kk==='damhirsch'?'Damhirsch':'Rothirsch')+' · '+htEsc(T.alter||'')+(T.gew?' · '+T.gew+' kg':'')+' · Tag '+T.tag+'</div><div class="big">'+htEn(T)+'</div>';
  if(T.kk==='rehbock'?!F.keine:T.kk==='damhirsch'?F.pts!=null:F.wert)h+='<div class="big"><b>'+htNum(F.pts)+'</b> CIC-Punkte</div><div class="htM" style="color:'+M.c+';border-color:'+M.c+'">'+(M.i?M.i+' ':'')+M.n+'</div><table>'+F.rows.map(r=>'<tr><td>'+htEsc(r[0])+' <small style="opacity:.7">'+htEsc(r[1])+'</small></td><td>'+htNum(r[3])+'</td></tr>').join('')+'</table>';
  else h+='<div style="opacity:.8;margin-top:6px">'+(T.kk==='rehbock'?'Keine Wertung – Spießer und Gabler werden nicht gewertet':T.kk==='damhirsch'?'Keine Wertung – Spießer werden nicht gewertet':'Keine Wertung – zu schwach')+'</div>';
  h+='<p style="font-size:12px;opacity:.6;margin-top:10px">Schädel nach „Deer skull“ von Giebel (Sketchfab), CC BY-SA 4.0, bearbeitet; Geweih aus Scans (siehe Lizenzen im Menü)</p>';$('htR').innerHTML=h;HV.auto=true}
// Eigenständige Ansicht (nicht an die Wand gekoppelt – auch für ein späteres Trophäenhaus): HT.ansicht({liste, start, zurueck, text})
// liste = Trophäen-Einträge (nur präparierte), start = Nummer in der Liste, zurueck = Funktion beim Schließen, text = Beschriftung des Zurück-Knopfs
function htAnsicht(o){o=o||{};const L=Array.isArray(o.liste)?o.liste:htSorted();
  if(!L.length){msg('Noch keine präparierten Trophäen – nach dem Bergen eines Hirschs in der Auswertung „Trophäe präparieren lassen“',3.6);return false}
  if(!HT.ready){msg('Trophäen werden noch geladen – gleich nochmal',2.4);return false}
  if(!HV.sc){HV.sc=new THREE.Scene();HV.sc.background=new THREE.Color(0x231a12);HV.sc.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.85));const l=new THREE.DirectionalLight(0xffe6c4,1.05);l.position.set(1.5,2,3);HV.sc.add(l);
    const l2=new THREE.DirectionalLight(0xbcd2ff,.35);l2.position.set(-2,1,-1);HV.sc.add(l2);HV.cam=new THREE.PerspectiveCamera(35,1,.05,50)}
  if(HV.open)return true;
  try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}   // Laptop: Maus freigeben, damit Liste und Zurück-Knopf klickbar sind
  HV.L=L;HV.back=typeof o.zurueck==='function'?o.zurueck:null;htOvEl();$('htX').textContent=o.text||'Zurück in die Lodge';
  $('htOv').style.display='block';document.body.classList.add('htOv');HV.open=true;HV.was=paused;paused=true;HV.yaw=0;HV.pitch=.08;HV.dist=2.7;htShow(typeof o.start==='number'?o.start:0);return true}
addEventListener('keydown',e=>{if(HV.open&&(e.key==='Escape'||e.key==='e'||e.key==='E')){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')htClose()}},true);
function htOpen(i){return htAnsicht({liste:htSorted(),start:i})}
function htClose(){const b=HV.back;HV.back=null;HV.L=null;HV.open=false;$('htOv').style.display='none';document.body.classList.remove('htOv');paused=HV.was;if(HV.g){HV.sc.remove(HV.g);HV.g=null}if(b)try{b()}catch(e){console.warn(e)}}
function htRender(){if(HV.auto)HV.yaw=Math.sin(performance.now()*.00045)*.6;const W=innerWidth,H=innerHeight,c=HV.cam,cp=Math.cos(HV.pitch);
  c.position.set(Math.sin(HV.yaw)*cp*HV.dist,Math.sin(HV.pitch)*HV.dist,Math.cos(HV.yaw)*cp*HV.dist);c.position.y+=.16;c.lookAt(0,.16,0);c.aspect=W/H;
  const l=$('htL'),r=$('htR'),lw=l?l.offsetWidth+10:0,rw=r?r.offsetWidth+10:0;c.setViewOffset(W,H,(rw-lw)/2,0,W,H);c.updateProjectionMatrix();
  renderer.clear();renderer.render(HV.sc,c)}
if(typeof loop==='function'){const _lp=loop;loop=function(){if(HV.open){try{htRender()}catch(e){console.warn(e);htClose()}requestAnimationFrame(loop);return}return _lp.apply(this,arguments)}}
if(typeof doAct==='function'){const _da=doAct;doAct=function(){const t=typeof actTarget!=='undefined'?actTarget:null;if(t&&t.k==='isle_troph')return htOpen();return _da.apply(this,arguments)}}
// Lizenz auf dem Startbildschirm
{const c=$('credits');if(c)c.textContent+=' · Trophäen: Geweih, Schädel und Brett nach „Deer skull“ von Giebel (Sketchfab, CC BY-SA 4.0), bearbeitet – das bearbeitete Modell steht unter derselben Lizenz'}
HT.ansicht=htAnsicht;HT.open=htOpen;HT.show=htShow;HT.full=htFull;HT.sorted=htSorted;HT.wall=htWall;HT.wandStueck=htWandStueck;HT.list=htList;HT.prep=htPrep;
}
